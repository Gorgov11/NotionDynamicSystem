import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  boolean,
  integer,
  uuid,
  pgEnum,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organization/Workspace table
export const organizations = pgTable("organizations", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  slug: varchar("slug", { length: 100 }).notNull().unique(),
  icon: varchar("icon", { length: 10 }),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Organization member roles enum
export const memberRoleEnum = pgEnum("member_role", ["owner", "admin", "editor", "viewer"]);

// Organization members
export const organizationMembers = pgTable("organization_members", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  userId: varchar("user_id").references(() => users.id, { onDelete: "cascade" }).notNull(),
  role: memberRoleEnum("role").notNull().default("viewer"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

// Pages table
export const pages: any = pgTable("pages", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: uuid("organization_id").references(() => organizations.id, { onDelete: "cascade" }).notNull(),
  parentId: uuid("parent_id").references((): any => pages.id, { onDelete: "cascade" }),
  title: varchar("title", { length: 255 }).notNull().default("Untitled"),
  icon: varchar("icon", { length: 10 }),
  coverImage: varchar("cover_image", { length: 500 }),
  isPublic: boolean("is_public").default(false),
  isDatabase: boolean("is_database").default(false),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Block types enum
export const blockTypeEnum = pgEnum("block_type", [
  "paragraph",
  "heading_1",
  "heading_2", 
  "heading_3",
  "bulleted_list",
  "numbered_list",
  "quote",
  "code",
  "divider",
  "image",
  "embed",
  "table",
  "database"
]);

// Blocks table
export const blocks: any = pgTable("blocks", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: uuid("page_id").references(() => pages.id, { onDelete: "cascade" }).notNull(),
  type: blockTypeEnum("type").notNull().default("paragraph"),
  content: jsonb("content"),
  position: integer("position").notNull(),
  parentBlockId: uuid("parent_block_id").references((): any => blocks.id, { onDelete: "cascade" }),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Database properties
export const databaseProperties = pgTable("database_properties", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: uuid("page_id").references(() => pages.id, { onDelete: "cascade" }).notNull(),
  name: varchar("name", { length: 255 }).notNull(),
  type: varchar("type", { length: 50 }).notNull(), // text, number, select, multi_select, date, checkbox, url, email, phone, formula, relation, created_time, created_by, last_edited_time, last_edited_by
  options: jsonb("options"), // For select/multi_select options
  position: integer("position").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Database rows (tasks/items)
export const databaseRows = pgTable("database_rows", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: uuid("page_id").references(() => pages.id, { onDelete: "cascade" }).notNull(),
  data: jsonb("data"), // Key-value pairs of property values
  position: integer("position").notNull(),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Comments
export const comments = pgTable("comments", {
  id: uuid("id").primaryKey().default(sql`gen_random_uuid()`),
  pageId: uuid("page_id").references(() => pages.id, { onDelete: "cascade" }),
  blockId: uuid("block_id").references(() => blocks.id, { onDelete: "cascade" }),
  content: text("content").notNull(),
  createdBy: varchar("created_by").references(() => users.id).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  organizationMembers: many(organizationMembers),
  createdPages: many(pages),
  createdBlocks: many(blocks),
  createdRows: many(databaseRows),
  comments: many(comments),
}));

export const organizationsRelations = relations(organizations, ({ many }) => ({
  members: many(organizationMembers),
  pages: many(pages),
}));

export const organizationMembersRelations = relations(organizationMembers, ({ one }) => ({
  organization: one(organizations, {
    fields: [organizationMembers.organizationId],
    references: [organizations.id],
  }),
  user: one(users, {
    fields: [organizationMembers.userId],
    references: [users.id],
  }),
}));

export const pagesRelations = relations(pages, ({ one, many }) => ({
  organization: one(organizations, {
    fields: [pages.organizationId],
    references: [organizations.id],
  }),
  parent: one(pages, {
    fields: [pages.parentId],
    references: [pages.id],
  }),
  children: many(pages),
  creator: one(users, {
    fields: [pages.createdBy],
    references: [users.id],
  }),
  blocks: many(blocks),
  properties: many(databaseProperties),
  rows: many(databaseRows),
  comments: many(comments),
}));

export const blocksRelations = relations(blocks, ({ one, many }) => ({
  page: one(pages, {
    fields: [blocks.pageId],
    references: [pages.id],
  }),
  parent: one(blocks, {
    fields: [blocks.parentBlockId],
    references: [blocks.id],
  }),
  children: many(blocks),
  creator: one(users, {
    fields: [blocks.createdBy],
    references: [users.id],
  }),
  comments: many(comments),
}));

export const databasePropertiesRelations = relations(databaseProperties, ({ one }) => ({
  page: one(pages, {
    fields: [databaseProperties.pageId],
    references: [pages.id],
  }),
}));

export const databaseRowsRelations = relations(databaseRows, ({ one }) => ({
  page: one(pages, {
    fields: [databaseRows.pageId],
    references: [pages.id],
  }),
  creator: one(users, {
    fields: [databaseRows.createdBy],
    references: [users.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one }) => ({
  page: one(pages, {
    fields: [comments.pageId],
    references: [pages.id],
  }),
  block: one(blocks, {
    fields: [comments.blockId],
    references: [blocks.id],
  }),
  creator: one(users, {
    fields: [comments.createdBy],
    references: [users.id],
  }),
}));

// Schema types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = typeof organizations.$inferInsert;

export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type InsertOrganizationMember = typeof organizationMembers.$inferInsert;

export type Page = typeof pages.$inferSelect;
export type InsertPage = typeof pages.$inferInsert;

export type Block = typeof blocks.$inferSelect;
export type InsertBlock = typeof blocks.$inferInsert;

export type DatabaseProperty = typeof databaseProperties.$inferSelect;
export type InsertDatabaseProperty = typeof databaseProperties.$inferInsert;

export type DatabaseRow = typeof databaseRows.$inferSelect;
export type InsertDatabaseRow = typeof databaseRows.$inferInsert;

export type Comment = typeof comments.$inferSelect;
export type InsertComment = typeof comments.$inferInsert;

// Zod schemas
export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertPageSchema = createInsertSchema(pages).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertBlockSchema = createInsertSchema(blocks).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertDatabaseRowSchema = createInsertSchema(databaseRows).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
