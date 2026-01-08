# SCI Web Extraction System

## Overview

A full-stack web application for automating data extraction from the SCI Web portal using Selenium. The system features a React dashboard for managing extraction jobs and monitoring progress, with a Node.js/Express backend that coordinates browser automation tasks. Workers (either local or server-side) execute Selenium scripts to scrape data from the target portal.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Routing**: Wouter (lightweight alternative to React Router)
- **State Management**: TanStack Query (React Query) for server state with automatic polling for active extractions
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and CSS variables for theming (light/dark mode support)
- **Build Tool**: Vite with custom plugins for Replit integration

### Backend Architecture
- **Runtime**: Node.js with Express
- **Language**: TypeScript (ES modules)
- **Real-time Communication**: Socket.IO for worker registration and progress updates
- **Browser Automation**: Selenium WebDriver with headless Chrome for web scraping
- **API Design**: RESTful endpoints with Zod schema validation defined in shared routes

### Data Storage
- **Database**: PostgreSQL via Drizzle ORM
- **Schema**: Two main tables - `extractions` (job records with status, progress, logs) and `workers` (connected automation workers)
- **Migrations**: Drizzle Kit for schema management (`db:push` command)

### Worker System Design
The application supports a distributed worker model:
- Workers connect via Socket.IO and register their availability
- Extraction jobs are assigned to available workers
- Workers report progress and completion status back to the server
- Supports both server-side execution and local worker clients

### Key Design Decisions

1. **Shared Schema/Routes**: Types and validation schemas are defined once in `/shared` and imported by both client and server, ensuring type safety across the stack.

2. **Polling for Real-time Updates**: Active extractions use TanStack Query's refetch interval instead of WebSocket push for UI updates, simplifying the client-side state management.

3. **Headless Chrome in Replit**: The scraper uses specific Chrome flags (`--no-sandbox`, `--disable-dev-shm-usage`) for compatibility with containerized environments.

4. **Build System**: Custom esbuild script bundles server dependencies to reduce cold start times, while Vite handles the client build separately.

## External Dependencies

### Database
- PostgreSQL (connection via `DATABASE_URL` environment variable)
- Drizzle ORM for type-safe queries
- `connect-pg-simple` for session storage (if sessions are implemented)

### Browser Automation
- Selenium WebDriver
- Chrome/Chromium browser (headless mode)
- Target system: SCI Web portal (Brazilian water utility system)

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `SCI_USER`: Credentials for SCI Web login (referenced in attached assets)
- `SCI_PASSWORD`: Credentials for SCI Web login (referenced in attached assets)

### Frontend Libraries
- Radix UI primitives for accessible components
- date-fns for date formatting
- Socket.IO client for real-time worker communication
- Various shadcn/ui dependencies (class-variance-authority, clsx, tailwind-merge)