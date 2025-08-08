# Overview

This is a Somali-to-English translation application with a comprehensive admin panel. The system consists of a React frontend using modern UI components and a Node.js Express backend with PostgreSQL database integration. The application provides translation services with user authentication, translation history, favorites management, and detailed analytics for administrators.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with Tailwind CSS for styling and shadcn/ui component system
- **State Management**: TanStack React Query for server state management
- **Routing**: Wouter for client-side routing
- **Styling**: Tailwind CSS with custom design tokens and dark mode support

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Database ORM**: Drizzle ORM with PostgreSQL as the primary database
- **Authentication**: Replit OAuth integration with session-based authentication
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple
- **Build System**: ESBuild for production builds with TypeScript support

## Database Design
- **Users Table**: Stores user profiles with admin role support
- **Translations Table**: Records all translation requests with source/target languages
- **Favorites Table**: User-specific saved translations with relationships to translations
- **Sessions Table**: Session management for authentication persistence

## Authentication & Authorization
- **OAuth Provider**: Replit OpenID Connect for user authentication
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Role-Based Access**: Admin role system for administrative panel access
- **Security**: HTTP-only cookies with secure session handling

## API Structure
- **REST Endpoints**: RESTful API design with JSON responses
- **Admin Routes**: Protected endpoints for user management and analytics
- **Translation Routes**: CRUD operations for translations and favorites
- **Authentication Routes**: OAuth flow handling and user session management

# External Dependencies

## Database Services
- **Neon Database**: Serverless PostgreSQL hosting with connection pooling
- **Drizzle Kit**: Database migrations and schema management

## Authentication Services
- **Replit OAuth**: OpenID Connect authentication provider
- **Passport.js**: Authentication middleware with OpenID Connect strategy

## UI/UX Libraries
- **Radix UI**: Headless component primitives for accessibility
- **Tailwind CSS**: Utility-first CSS framework
- **Lucide React**: Icon library for consistent iconography
- **Recharts**: Chart library for analytics visualizations

## Development Tools
- **Vite**: Fast development server and build tool
- **TypeScript**: Type safety across frontend and backend
- **ESBuild**: Fast JavaScript bundler for production
- **TanStack Query**: Server state synchronization and caching