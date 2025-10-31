# OurCalendar - Shared Calendar for Couples

## Overview

OurCalendar is a web application designed for couples to share and manage calendar entries together. Users can create, view, edit, and delete calendar entries in both monthly calendar and list views. The application emphasizes a clean, intuitive interface with familiar calendar interaction patterns inspired by Google Calendar, Notion Calendar, and Apple Calendar.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework & Build System**
- React 18 with TypeScript for type-safe component development
- Vite as the build tool and development server for fast hot module replacement
- Wouter for lightweight client-side routing
- React Query (@tanstack/react-query) for server state management and caching

**UI Component System**
- Shadcn UI component library with Radix UI primitives for accessible, composable components
- Tailwind CSS for utility-first styling with custom design tokens
- Design system follows Material Design principles with custom theming
- Typography: Inter for UI elements, Libre Baskerville for entry titles
- Responsive layout with mobile-first approach

**State Management Strategy**
- React Query handles all server state (calendar entries, user data) with automatic caching and background refetching
- Local component state using React hooks for UI-only state (modal open/closed, current date selection)
- Form state managed via React Hook Form with Zod schema validation

**Key Design Patterns**
- Component composition with shared UI components in `/components/ui`
- Custom hooks for reusable logic (useAuth, use-toast, use-mobile)
- Optimistic updates via React Query mutations for responsive UX
- Toast notifications for user feedback on CRUD operations

### Backend Architecture

**Server Framework**
- Express.js server with TypeScript
- Session-based authentication with server-side session storage
- RESTful API endpoints under `/api` namespace
- Middleware chain: JSON parsing, request logging, authentication checks

**API Structure**
- `/api/auth/signup` - POST create new user account
- `/api/auth/login` - POST authenticate with username/password
- `/api/auth/logout` - POST destroy session
- `/api/auth/user` - GET authenticated user details (protected)
- `/api/entries` - GET all entries, POST new entry (protected)
- `/api/entries/:id` - GET/PATCH/DELETE specific entry (protected, edit/delete owner only)
- Authentication middleware (`isAuthenticated`) protects all data endpoints

**Data Layer**
- Drizzle ORM for type-safe database queries and schema management
- Database abstraction via IStorage interface for potential future storage implementations
- DatabaseStorage class implements all CRUD operations with Drizzle
- Zod schemas shared between client and server for validation consistency

**Session & Security**
- Simple username/password authentication with bcrypt password hashing (10 rounds)
- Express-session with PostgreSQL session store (connect-pg-simple)
- HTTP-only secure cookies with 1-week TTL and sameSite: "lax" for CSRF protection
- Session secret from environment variables
- Permission enforcement: users can only edit/delete their own entries

### Database Architecture

**ORM & Schema Management**
- Drizzle ORM with PostgreSQL dialect
- Schema-first approach with TypeScript types generated from Drizzle schemas
- Migration management via drizzle-kit
- Schema file at `/shared/schema.ts` shared between client and server

**Database Tables**

1. **users** - Stores user authentication and profile data
   - id (primary key, UUID)
   - username (unique, required) - for login
   - passwordHash (required) - bcrypt hashed password
   - firstName, lastName (optional) - for display names
   - createdAt, updatedAt timestamps

2. **calendarEntries** - Core application data
   - id (primary key, UUID)
   - userId (foreign key to users, cascade delete)
   - title, body (text fields)
   - date (stored as YYYY-MM-DD string)
   - createdAt, updatedAt timestamps
   - Indexes on userId and date for query performance

3. **sessions** - Server-side session storage
   - sid (session ID, primary key)
   - sess (JSONB session data)
   - expire (timestamp for session expiry)
   - Index on expire for cleanup queries

**Data Access Patterns**
- All entries shared across users (no user-specific filtering on read)
- Entries joined with user data for display (CalendarEntryWithUser type)
- Soft ownership via userId for edit/delete permissions
- Date-based queries optimized with database index

## External Dependencies

### Authentication
- **Simple username/password authentication** (no email or OAuth required)
  - Bcrypt password hashing for security
  - Session-based authentication with PostgreSQL storage
  - CSRF protection via sameSite: "lax" cookie attribute
  - Note: For public-facing applications with many users, consider adding CSRF tokens for additional security

### Database
- **Neon Serverless PostgreSQL**
  - WebSocket-based connections via @neondatabase/serverless
  - Connection pooling with pg Pool
  - DATABASE_URL environment variable for connection string

### UI Component Libraries
- **Radix UI** - Headless component primitives (20+ components)
  - Dialog, Dropdown, Popover, Toast, etc.
  - Accessibility built-in (ARIA attributes, keyboard navigation)
  
### Utility Libraries
- **bcrypt** - Password hashing for authentication security
- **date-fns** - Date manipulation and formatting
- **react-hook-form** - Form state management with validation
- **zod** - Schema validation shared across client/server
- **class-variance-authority** - Component variant styling

### Development Tools
- **Replit-specific plugins**
  - vite-plugin-runtime-error-modal for error overlay
  - vite-plugin-cartographer for development tooling
  - vite-plugin-dev-banner for development environment indicators

### Build Dependencies
- **esbuild** - Server-side bundle compilation for production
- **tsx** - TypeScript execution for development server
- **autoprefixer** & **postcss** - CSS processing pipeline