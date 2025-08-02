# Portfolio Generator

## Overview

This is a full-stack web application for creating professional portfolios. Users can input their personal information, skills, projects, and social media links through a form interface, and the application generates a complete HTML portfolio that can be downloaded. The app features a clean, modern interface built with React and shadcn/ui components, with real-time preview capabilities.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development patterns
- **Routing**: Wouter for lightweight client-side routing
- **UI Components**: shadcn/ui component library built on Radix UI primitives for accessible, customizable components
- **Styling**: Tailwind CSS with CSS variables for theming support (light/dark mode capability)
- **State Management**: React Query (@tanstack/react-query) for server state management and caching
- **Forms**: React Hook Form with Zod validation through @hookform/resolvers
- **Build Tool**: Vite for fast development and optimized production builds

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful API structure with /api prefix routing
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Database**: PostgreSQL with Neon serverless driver for scalable cloud database
- **Session Management**: Prepared for PostgreSQL-based sessions with connect-pg-simple
- **Development**: tsx for TypeScript execution in development, esbuild for production builds

### Data Storage Solutions
- **Primary Database**: PostgreSQL configured for production use
- **ORM**: Drizzle ORM with schema-first approach in `shared/schema.ts`
- **Migrations**: Drizzle Kit for database schema migrations in `./migrations` directory
- **Development Storage**: In-memory storage implementation for development/testing
- **Session Store**: PostgreSQL-based session storage for user authentication

### Authentication and Authorization
- **Session-based Authentication**: Cookie-based sessions stored in PostgreSQL
- **User Schema**: Basic user model with username/password fields and UUID primary keys
- **Password Security**: Prepared for bcrypt hashing (dependencies suggest secure password handling)
- **CORS**: Configured for cross-origin requests with credentials support

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless**: Serverless PostgreSQL database driver for cloud deployment
- **drizzle-orm** and **drizzle-zod**: Type-safe ORM with Zod schema validation
- **@tanstack/react-query**: Server state management and caching
- **wouter**: Lightweight routing for React applications

### UI and Styling Dependencies
- **@radix-ui/***: Comprehensive set of accessible UI primitives (dialogs, dropdowns, forms, etc.)
- **tailwindcss**: Utility-first CSS framework
- **class-variance-authority**: Type-safe variant API for component styling
- **lucide-react**: Modern icon library
- **embla-carousel-react**: Touch-friendly carousel component

### Development and Build Tools
- **vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **@replit/vite-plugin-runtime-error-modal**: Development error handling
- **@replit/vite-plugin-cartographer**: Replit-specific development features
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for Node.js development

### Utility Libraries
- **date-fns**: Modern date utility library
- **clsx** and **tailwind-merge**: Conditional CSS class utilities
- **nanoid**: URL-safe unique ID generator
- **cmdk**: Command palette component library

### Form and Validation
- **react-hook-form**: Performant forms with easy validation
- **@hookform/resolvers**: Validation resolvers for popular schema libraries
- **zod**: TypeScript-first schema validation (implied through drizzle-zod)