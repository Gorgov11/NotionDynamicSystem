import type { Express, Request } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { 
  insertOrganizationSchema, 
  insertPageSchema, 
  insertBlockSchema,
  insertDatabaseRowSchema,
  insertCommentSchema,
  type Organization,
  type Page,
  type Block,
  type DatabaseRow,
} from "@shared/schema";
import { z } from "zod";

interface AuthenticatedRequest extends Request {
  user?: {
    claims: {
      sub: string;
      email?: string;
      first_name?: string;
      last_name?: string;
      profile_image_url?: string;
    };
  };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Organization routes
  app.post('/api/organizations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertOrganizationSchema.parse(req.body);
      
      const organization = await storage.createOrganization({ ...data, userId });
      res.json(organization);
    } catch (error) {
      console.error("Error creating organization:", error);
      res.status(500).json({ message: "Failed to create organization" });
    }
  });

  app.get('/api/organizations', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const organizations = await storage.getUserOrganizations(userId);
      res.json(organizations);
    } catch (error) {
      console.error("Error fetching organizations:", error);
      res.status(500).json({ message: "Failed to fetch organizations" });
    }
  });

  app.get('/api/organizations/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Check if user is member of organization
      const member = await storage.getOrganizationMember(id, userId);
      if (!member) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const organization = await storage.getOrganization(id);
      if (!organization) {
        return res.status(404).json({ message: "Organization not found" });
      }
      
      res.json(organization);
    } catch (error) {
      console.error("Error fetching organization:", error);
      res.status(500).json({ message: "Failed to fetch organization" });
    }
  });

  app.get('/api/organizations/:id/members', isAuthenticated, async (req: AuthenticatedRequest, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const member = await storage.getOrganizationMember(id, userId);
      if (!member) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const members = await storage.getOrganizationMembers(id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching organization members:", error);
      res.status(500).json({ message: "Failed to fetch organization members" });
    }
  });

  // Page routes
  app.post('/api/pages', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertPageSchema.parse({ ...req.body, createdBy: userId });
      
      // Check if user can create pages in this organization
      const member = await storage.getOrganizationMember(data.organizationId, userId);
      if (!member || !["owner", "admin", "editor"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const page = await storage.createPage(data);
      res.json(page);
    } catch (error) {
      console.error("Error creating page:", error);
      res.status(500).json({ message: "Failed to create page" });
    }
  });

  app.get('/api/organizations/:orgId/pages', isAuthenticated, async (req: any, res) => {
    try {
      const { orgId } = req.params;
      const userId = req.user.claims.sub;
      
      const member = await storage.getOrganizationMember(orgId, userId);
      if (!member) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const pages = await storage.getPagesByOrganization(orgId);
      res.json(pages);
    } catch (error) {
      console.error("Error fetching pages:", error);
      res.status(500).json({ message: "Failed to fetch pages" });
    }
  });

  app.get('/api/pages/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const page = await storage.getPage(id);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      // Check access
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member && !page.isPublic) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      res.json(page);
    } catch (error) {
      console.error("Error fetching page:", error);
      res.status(500).json({ message: "Failed to fetch page" });
    }
  });

  app.patch('/api/pages/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const page = await storage.getPage(id);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member || !["owner", "admin", "editor"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedPage = await storage.updatePage(id, req.body);
      res.json(updatedPage);
    } catch (error) {
      console.error("Error updating page:", error);
      res.status(500).json({ message: "Failed to update page" });
    }
  });

  // Block routes
  app.get('/api/pages/:pageId/blocks', isAuthenticated, async (req: any, res) => {
    try {
      const { pageId } = req.params;
      const userId = req.user.claims.sub;
      
      const page = await storage.getPage(pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member && !page.isPublic) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const blocks = await storage.getPageBlocks(pageId);
      res.json(blocks);
    } catch (error) {
      console.error("Error fetching blocks:", error);
      res.status(500).json({ message: "Failed to fetch blocks" });
    }
  });

  app.post('/api/blocks', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertBlockSchema.parse({ ...req.body, createdBy: userId });
      
      const page = await storage.getPage(data.pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member || !["owner", "admin", "editor"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const block = await storage.createBlock(data);
      res.json(block);
    } catch (error) {
      console.error("Error creating block:", error);
      res.status(500).json({ message: "Failed to create block" });
    }
  });

  app.patch('/api/blocks/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Get block and check permissions through page
      const blocks = await storage.getPageBlocks(req.body.pageId);
      const block = blocks.find(b => b.id === id);
      
      if (!block) {
        return res.status(404).json({ message: "Block not found" });
      }
      
      const page = await storage.getPage(block.pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member || !["owner", "admin", "editor"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedBlock = await storage.updateBlock(id, req.body);
      res.json(updatedBlock);
    } catch (error) {
      console.error("Error updating block:", error);
      res.status(500).json({ message: "Failed to update block" });
    }
  });

  // Database routes
  app.get('/api/pages/:pageId/database-rows', isAuthenticated, async (req: any, res) => {
    try {
      const { pageId } = req.params;
      const userId = req.user.claims.sub;
      
      const page = await storage.getPage(pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member && !page.isPublic) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const rows = await storage.getDatabaseRows(pageId);
      res.json(rows);
    } catch (error) {
      console.error("Error fetching database rows:", error);
      res.status(500).json({ message: "Failed to fetch database rows" });
    }
  });

  app.post('/api/database-rows', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertDatabaseRowSchema.parse({ ...req.body, createdBy: userId });
      
      const page = await storage.getPage(data.pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member || !["owner", "admin", "editor"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const row = await storage.createDatabaseRow(data);
      res.json(row);
    } catch (error) {
      console.error("Error creating database row:", error);
      res.status(500).json({ message: "Failed to create database row" });
    }
  });

  app.patch('/api/database-rows/:id', isAuthenticated, async (req: any, res) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      const rows = await storage.getDatabaseRows(req.body.pageId);
      const row = rows.find(r => r.id === id);
      
      if (!row) {
        return res.status(404).json({ message: "Database row not found" });
      }
      
      const page = await storage.getPage(row.pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member || !["owner", "admin", "editor"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const updatedRow = await storage.updateDatabaseRow(id, req.body);
      res.json(updatedRow);
    } catch (error) {
      console.error("Error updating database row:", error);
      res.status(500).json({ message: "Failed to update database row" });
    }
  });

  // Comment routes
  app.get('/api/pages/:pageId/comments', isAuthenticated, async (req: any, res) => {
    try {
      const { pageId } = req.params;
      const userId = req.user.claims.sub;
      
      const page = await storage.getPage(pageId);
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member && !page.isPublic) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const comments = await storage.getPageComments(pageId);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const data = insertCommentSchema.parse({ ...req.body, createdBy: userId });
      
      let page: Page | undefined;
      if (data.pageId) {
        page = await storage.getPage(data.pageId);
      } else if (data.blockId) {
        const blocks = await storage.getPageBlocks(data.blockId);
        const block = blocks.find(b => b.id === data.blockId);
        if (block) {
          page = await storage.getPage(block.pageId);
        }
      }
      
      if (!page) {
        return res.status(404).json({ message: "Page not found" });
      }
      
      const member = await storage.getOrganizationMember(page.organizationId, userId);
      if (!member || !["owner", "admin", "editor", "viewer"].includes(member.role)) {
        return res.status(403).json({ message: "Access denied" });
      }
      
      const comment = await storage.createComment(data);
      res.json(comment);
    } catch (error) {
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket server for real-time collaboration
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });
  
  wss.on('connection', (ws, req) => {
    console.log('WebSocket connection established');
    
    ws.on('message', (message) => {
      try {
        const data = JSON.parse(message.toString());
        
        // Broadcast to all connected clients except sender
        wss.clients.forEach((client) => {
          if (client !== ws && client.readyState === 1) { // WebSocket.OPEN
            client.send(JSON.stringify(data));
          }
        });
      } catch (error) {
        console.error('Error processing WebSocket message:', error);
      }
    });
    
    ws.on('close', () => {
      console.log('WebSocket connection closed');
    });
  });

  return httpServer;
}
