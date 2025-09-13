# Notion-like Workspace Application

A comprehensive multi-tenant workspace application that enables teams to create collaborative documents, databases, and workspaces with real-time collaboration features.

## Features

### 🔐 Authentication & Security
- **Replit OpenID Connect Integration** - Secure user authentication
- **Multi-tenant Organizations** - Automatic workspace creation for new users
- **Role-based Permissions** - OWNER, ADMIN, EDITOR, VIEWER roles
- **Session Management** - Robust session persistence with token refresh

### 📝 Content Management
- **Block-based Rich Text Editor** - Powered by TipTap with slash commands
- **Hierarchical Page Structure** - Organize content in nested pages
- **Multiple Content Types** - Support for text, headings, lists, and more
- **Real-time Editing** - Live collaboration with conflict resolution

### 🗄️ Database Functionality
- **Multiple View Types** - Table, Kanban, Calendar, and Gallery views
- **Custom Properties** - Configurable field types for database records
- **Drag & Drop Interface** - Intuitive kanban board management
- **JSONB Storage** - Flexible record data structure

### 👥 Collaboration Features
- **Real-time Updates** - WebSocket-powered live synchronization
- **User Presence** - See who's online and where they're working
- **Live Cursors** - Real-time cursor tracking during editing
- **Comments System** - Threaded discussions on pages and records

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **shadcn/ui + Radix UI** for accessible component library
- **Tailwind CSS** for styling
- **TanStack Query** for server state management
- **Wouter** for client-side routing

### Backend
- **Express.js** with TypeScript
- **PostgreSQL** with Drizzle ORM
- **WebSocket** for real-time features
- **Passport.js** for authentication middleware
- **Zod** for runtime type validation

### Database
- **PostgreSQL** (Neon serverless)
- **Drizzle ORM** for type-safe database operations
- **Session Storage** via connect-pg-simple

## Getting Started

### Prerequisites
- Node.js 18+ 
- PostgreSQL database
- Replit account for authentication

### Installation

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Set up environment variables**
   The application uses Replit's built-in environment management for database and authentication secrets.

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Access the application**
   Navigate to `http://localhost:5000` in your browser.

### Environment Configuration

The application automatically handles environment-specific configurations:

- **Development**: Uses MemoryStore for sessions, secure cookies disabled
- **Production**: Uses PostgreSQL session store, secure cookies enabled

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/         # Application pages
│   │   ├── lib/           # Utility functions
│   │   └── hooks/         # Custom React hooks
├── server/                # Express backend
│   ├── routes.ts          # API route definitions
│   ├── db.ts             # Database configuration
│   ├── replitAuth.ts     # Authentication setup
│   └── storage.ts        # Storage interface
├── shared/               # Shared types and schemas
│   └── schema.ts         # Database schema and types
└── package.json
```

## Key Components

### Block Editor
- Rich text editing with TipTap
- Slash commands for quick content creation
- Support for various block types (headings, lists, etc.)
- Real-time collaborative editing

### Kanban Board
- Drag and drop functionality
- Multiple swim lanes
- Real-time updates across users
- Customizable database views

### Command Palette
- Quick access to all features (Cmd+K)
- Page and database creation
- Fast navigation between workspaces

### User Presence
- Real-time user indicators
- Live cursor tracking
- Collaborative editing awareness

## Authentication Flow

1. User clicks login button
2. Redirected to Replit OpenID Connect provider
3. After successful authentication, user is redirected back
4. Session is created with secure token management
5. Automatic organization/workspace creation for new users

## Database Schema

The application uses a PostgreSQL database with the following core entities:

- **Users** - Authentication and profile information
- **Organizations** - Multi-tenant workspaces
- **Pages** - Hierarchical content structure
- **Blocks** - Rich text content elements
- **Database Properties** - Configurable field definitions
- **Database Rows** - Records within database pages
- **Comments** - Threaded discussion system

## Development Guidelines

### Adding New Features
1. Define data models in `shared/schema.ts`
2. Update storage interface in `server/storage.ts`
3. Implement API routes in `server/routes.ts`
4. Create frontend components with proper TypeScript types
5. Add data-testid attributes for testing

### Code Conventions
- Use TypeScript for type safety
- Follow existing component patterns
- Use shadcn/ui components when possible
- Implement proper error handling
- Add loading states for async operations

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes following the code conventions
4. Add tests for new functionality
5. Submit a pull request

## License

This project is licensed under the MIT License.