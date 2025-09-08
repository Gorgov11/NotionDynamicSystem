import {
  users,
  organizations,
  organizationMembers,
  pages,
  blocks,
  databaseProperties,
  databaseRows,
  comments,
  type User,
  type UpsertUser,
  type Organization,
  type InsertOrganization,
  type OrganizationMember,
  type InsertOrganizationMember,
  type Page,
  type InsertPage,
  type Block,
  type InsertBlock,
  type DatabaseProperty,
  type InsertDatabaseProperty,
  type DatabaseRow,
  type InsertDatabaseRow,
  type Comment,
  type InsertComment,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc, asc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  
  // Organization operations
  createOrganization(org: InsertOrganization & { userId: string }): Promise<Organization>;
  getOrganization(id: string): Promise<Organization | undefined>;
  getOrganizationBySlug(slug: string): Promise<Organization | undefined>;
  getUserOrganizations(userId: string): Promise<(Organization & { role: string })[]>;
  
  // Organization member operations
  addOrganizationMember(member: InsertOrganizationMember): Promise<OrganizationMember>;
  getOrganizationMembers(organizationId: string): Promise<(OrganizationMember & { user: User })[]>;
  getOrganizationMember(organizationId: string, userId: string): Promise<OrganizationMember | undefined>;
  updateMemberRole(organizationId: string, userId: string, role: string): Promise<void>;
  
  // Page operations
  createPage(page: InsertPage): Promise<Page>;
  getPage(id: string): Promise<Page | undefined>;
  getPagesByOrganization(organizationId: string): Promise<Page[]>;
  getPageChildren(pageId: string): Promise<Page[]>;
  updatePage(id: string, updates: Partial<InsertPage>): Promise<Page>;
  deletePage(id: string): Promise<void>;
  
  // Block operations
  createBlock(block: InsertBlock): Promise<Block>;
  getPageBlocks(pageId: string): Promise<Block[]>;
  updateBlock(id: string, updates: Partial<InsertBlock>): Promise<Block>;
  deleteBlock(id: string): Promise<void>;
  
  // Database operations
  createDatabaseProperty(property: InsertDatabaseProperty): Promise<DatabaseProperty>;
  getDatabaseProperties(pageId: string): Promise<DatabaseProperty[]>;
  updateDatabaseProperty(id: string, updates: Partial<InsertDatabaseProperty>): Promise<DatabaseProperty>;
  
  createDatabaseRow(row: InsertDatabaseRow): Promise<DatabaseRow>;
  getDatabaseRows(pageId: string): Promise<DatabaseRow[]>;
  updateDatabaseRow(id: string, updates: Partial<InsertDatabaseRow>): Promise<DatabaseRow>;
  deleteDatabaseRow(id: string): Promise<void>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getPageComments(pageId: string): Promise<(Comment & { creator: User })[]>;
  getBlockComments(blockId: string): Promise<(Comment & { creator: User })[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  // Organization operations
  async createOrganization(orgData: InsertOrganization & { userId: string }): Promise<Organization> {
    const { userId, ...orgInsert } = orgData;
    const [org] = await db.insert(organizations).values(orgInsert).returning();
    
    // Add the creator as owner
    await this.addOrganizationMember({
      organizationId: org.id,
      userId,
      role: "owner",
    });
    
    return org;
  }

  async getOrganization(id: string): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.id, id));
    return org;
  }

  async getOrganizationBySlug(slug: string): Promise<Organization | undefined> {
    const [org] = await db.select().from(organizations).where(eq(organizations.slug, slug));
    return org;
  }

  async getUserOrganizations(userId: string): Promise<(Organization & { role: string })[]> {
    const result = await db
      .select({
        id: organizations.id,
        name: organizations.name,
        slug: organizations.slug,
        icon: organizations.icon,
        createdAt: organizations.createdAt,
        updatedAt: organizations.updatedAt,
        role: organizationMembers.role,
      })
      .from(organizations)
      .innerJoin(organizationMembers, eq(organizations.id, organizationMembers.organizationId))
      .where(eq(organizationMembers.userId, userId))
      .orderBy(organizations.name);
    
    return result;
  }

  // Organization member operations
  async addOrganizationMember(member: InsertOrganizationMember): Promise<OrganizationMember> {
    const [newMember] = await db.insert(organizationMembers).values(member).returning();
    return newMember;
  }

  async getOrganizationMembers(organizationId: string): Promise<(OrganizationMember & { user: User })[]> {
    const result = await db
      .select({
        id: organizationMembers.id,
        organizationId: organizationMembers.organizationId,
        userId: organizationMembers.userId,
        role: organizationMembers.role,
        joinedAt: organizationMembers.joinedAt,
        user: users,
      })
      .from(organizationMembers)
      .innerJoin(users, eq(organizationMembers.userId, users.id))
      .where(eq(organizationMembers.organizationId, organizationId));
    
    return result;
  }

  async getOrganizationMember(organizationId: string, userId: string): Promise<OrganizationMember | undefined> {
    const [member] = await db
      .select()
      .from(organizationMembers)
      .where(and(
        eq(organizationMembers.organizationId, organizationId),
        eq(organizationMembers.userId, userId)
      ));
    return member;
  }

  async updateMemberRole(organizationId: string, userId: string, role: string): Promise<void> {
    await db
      .update(organizationMembers)
      .set({ role: role as any })
      .where(and(
        eq(organizationMembers.organizationId, organizationId),
        eq(organizationMembers.userId, userId)
      ));
  }

  // Page operations
  async createPage(page: InsertPage): Promise<Page> {
    const result = await db.insert(pages).values(page).returning();
    return result[0];
  }

  async getPage(id: string): Promise<Page | undefined> {
    const [page] = await db.select().from(pages).where(eq(pages.id, id));
    return page;
  }

  async getPagesByOrganization(organizationId: string): Promise<Page[]> {
    const result = await db
      .select()
      .from(pages)
      .where(eq(pages.organizationId, organizationId))
      .orderBy(asc(pages.title));
    return result;
  }

  async getPageChildren(pageId: string): Promise<Page[]> {
    const result = await db
      .select()
      .from(pages)
      .where(eq(pages.parentId, pageId))
      .orderBy(asc(pages.title));
    return result;
  }

  async updatePage(id: string, updates: Partial<InsertPage>): Promise<Page> {
    const [updatedPage] = await db
      .update(pages)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(pages.id, id))
      .returning();
    return updatedPage;
  }

  async deletePage(id: string): Promise<void> {
    await db.delete(pages).where(eq(pages.id, id));
  }

  // Block operations
  async createBlock(block: InsertBlock): Promise<Block> {
    const result = await db.insert(blocks).values(block).returning();
    return result[0];
  }

  async getPageBlocks(pageId: string): Promise<Block[]> {
    const result = await db
      .select()
      .from(blocks)
      .where(eq(blocks.pageId, pageId))
      .orderBy(asc(blocks.position));
    return result;
  }

  async updateBlock(id: string, updates: Partial<InsertBlock>): Promise<Block> {
    const [updatedBlock] = await db
      .update(blocks)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(blocks.id, id))
      .returning();
    return updatedBlock;
  }

  async deleteBlock(id: string): Promise<void> {
    await db.delete(blocks).where(eq(blocks.id, id));
  }

  // Database operations
  async createDatabaseProperty(property: InsertDatabaseProperty): Promise<DatabaseProperty> {
    const [newProperty] = await db.insert(databaseProperties).values(property).returning();
    return newProperty;
  }

  async getDatabaseProperties(pageId: string): Promise<DatabaseProperty[]> {
    const result = await db
      .select()
      .from(databaseProperties)
      .where(eq(databaseProperties.pageId, pageId))
      .orderBy(asc(databaseProperties.position));
    return result;
  }

  async updateDatabaseProperty(id: string, updates: Partial<InsertDatabaseProperty>): Promise<DatabaseProperty> {
    const [updatedProperty] = await db
      .update(databaseProperties)
      .set(updates)
      .where(eq(databaseProperties.id, id))
      .returning();
    return updatedProperty;
  }

  async createDatabaseRow(row: InsertDatabaseRow): Promise<DatabaseRow> {
    const [newRow] = await db.insert(databaseRows).values(row).returning();
    return newRow;
  }

  async getDatabaseRows(pageId: string): Promise<DatabaseRow[]> {
    const result = await db
      .select()
      .from(databaseRows)
      .where(eq(databaseRows.pageId, pageId))
      .orderBy(asc(databaseRows.position));
    return result;
  }

  async updateDatabaseRow(id: string, updates: Partial<InsertDatabaseRow>): Promise<DatabaseRow> {
    const [updatedRow] = await db
      .update(databaseRows)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(databaseRows.id, id))
      .returning();
    return updatedRow;
  }

  async deleteDatabaseRow(id: string): Promise<void> {
    await db.delete(databaseRows).where(eq(databaseRows.id, id));
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db.insert(comments).values(comment).returning();
    return newComment;
  }

  async getPageComments(pageId: string): Promise<(Comment & { creator: User })[]> {
    const result = await db
      .select({
        id: comments.id,
        pageId: comments.pageId,
        blockId: comments.blockId,
        content: comments.content,
        createdBy: comments.createdBy,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        creator: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.createdBy, users.id))
      .where(eq(comments.pageId, pageId))
      .orderBy(desc(comments.createdAt));
    
    return result;
  }

  async getBlockComments(blockId: string): Promise<(Comment & { creator: User })[]> {
    const result = await db
      .select({
        id: comments.id,
        pageId: comments.pageId,
        blockId: comments.blockId,
        content: comments.content,
        createdBy: comments.createdBy,
        createdAt: comments.createdAt,
        updatedAt: comments.updatedAt,
        creator: users,
      })
      .from(comments)
      .innerJoin(users, eq(comments.createdBy, users.id))
      .where(eq(comments.blockId, blockId))
      .orderBy(desc(comments.createdAt));
    
    return result;
  }
}

export const storage = new DatabaseStorage();
