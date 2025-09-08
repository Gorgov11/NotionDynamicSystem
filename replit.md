# Overview

This is a Notion-like workspace application that allows teams to create collaborative documents, databases, and workspaces. The system supports real-time collaboration, multi-tenancy through organizations, and provides various view types for databases including kanban boards, tables, calendars, and galleries. Users can create pages with rich block-based content, manage databases with custom properties, and collaborate in real-time with presence indicators and live cursors.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The client is built using React with TypeScript and uses Vite as the build tool. The UI is constructed with shadcn/ui components (based on Radix UI) and styled with Tailwind CSS. The application uses Wouter for client-side routing and TanStack Query for server state management.

**Key Frontend Components:**
- **Block Editor**: Uses TipTap for rich text editing with block-based content structure
- **Kanban Board**: Drag-and-drop interface for database records with different view modes
- **Sidebar**: Navigation component for workspace and page management
- **Command Palette**: Quick access interface for creating pages and executing commands
- **User Presence**: Real-time user presence indicators and cursor tracking

**State Management:**
- Context API for workspace and theme management
- TanStack Query for API calls and caching
- Local state for UI interactions and real-time features

## Backend Architecture
The server is built with Express.js and TypeScript, following a RESTful API design. It uses Drizzle ORM for database operations with PostgreSQL as the primary database.

**Core API Structure:**
- Authentication routes for user management
- Organization management for multi-tenancy
- Page and block CRUD operations
- Database and record management
- Real-time WebSocket connections

**Data Layer:**
- Drizzle ORM with PostgreSQL for structured data
- Session storage using PostgreSQL with connect-pg-simple
- Schema validation with Zod for type-safe API operations

## Database Schema Design
The database uses PostgreSQL with a well-structured schema supporting multi-tenancy:

**Core Entities:**
- **Users**: Authentication and profile information
- **Organizations**: Multi-tenant workspaces with member roles
- **Pages**: Hierarchical page structure with support for both documents and databases
- **Blocks**: Content blocks for rich text editing (paragraphs, headings, lists, etc.)
- **Database Properties**: Configurable field types for database pages
- **Database Rows**: Records within database pages with JSONB values
- **Comments**: Threaded discussions on pages and records

**Multi-tenancy Support:**
- Organization-based isolation
- Role-based access control (OWNER, ADMIN, EDITOR, VIEWER)
- Hierarchical permissions through organization membership

## Real-time Features
WebSocket implementation provides live collaboration capabilities:

**Real-time Updates:**
- Block content synchronization
- User presence and cursor positions
- Live editing indicators
- Collaborative editing conflict resolution

## Authentication & Authorization
Uses Replit's OpenID Connect for authentication with session-based authorization:

**Security Features:**
- OpenID Connect integration with Replit
- Session management with secure cookies
- Role-based permissions at organization level
- Request-level authorization middleware

# External Dependencies

## Database & ORM
- **PostgreSQL**: Primary database via Neon serverless
- **Drizzle ORM**: Type-safe database operations
- **connect-pg-simple**: PostgreSQL session storage

## Authentication
- **Replit OpenID Connect**: User authentication and profile management
- **Passport.js**: Authentication middleware integration

## Frontend Libraries
- **shadcn/ui + Radix UI**: Component library for consistent UI
- **TipTap**: Rich text editor for block-based content
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight client-side routing

## Real-time Communication
- **WebSocket**: Native WebSocket implementation for real-time features
- **ws**: WebSocket library for Node.js server

## Development Tools
- **Vite**: Frontend build tool with HMR
- **TypeScript**: Type safety across the stack
- **Tailwind CSS**: Utility-first styling framework
- **Zod**: Runtime type validation and schema definition