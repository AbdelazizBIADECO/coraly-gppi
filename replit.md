# Overview

This project is an enterprise-grade analytics platform, the Coraly Portal Index dashboard, designed for monitoring and analyzing property portal performance. It tracks key metrics like LQI, MEI, DSHI, and PFOS, providing business intelligence to real estate marketplace operators, investors, and regulatory bodies. Its purpose is to facilitate data-driven decision-making, optimize portal performance, and identify market opportunities.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture

The frontend is a React 18 SPA with TypeScript, built using Vite. It utilizes `shadcn/ui` and Radix UI for its component library, styled with Tailwind CSS, supporting both light and dark themes. State management is handled by TanStack Query for server state and React hooks for local UI state. The application features a modular component structure, a sidebar navigation, and a detailed data exploration drawer.

## Backend Architecture

The backend is an Express.js server with TypeScript, following a RESTful API design. It uses Drizzle ORM for type-safe interactions with a PostgreSQL database, organized around core entities like brands, portals, and snapshots. Request handling includes middleware for logging and error management, integrating with Vite for full-stack development.

## Data Storage Solutions

The primary database is PostgreSQL, hosted on Neon for scalability. Drizzle ORM manages database interactions and migrations. The schema is normalized, supporting multi-tenant portfolio management, time-series data, and complex scoring metrics, with JSON fields for flexible data.

## Authentication and Authorization

Session management uses Express sessions with a PostgreSQL store for persistent server-side sessions. The system employs role-based access control (viewer/operator/admin) and plan-based feature gating (free/professional/enterprise). Security involves server-side session validation and deny-by-default access control logic for protected routes.

# External Dependencies

**Database Hosting**: Neon PostgreSQL serverless database.
**UI Component Library**: Radix UI primitives and shadcn/ui.
**Development Tools**: Vite for fast builds and HMR.
**Styling**: Tailwind CSS for utility-first styling.
**Data Fetching**: TanStack Query for client-side data management.
**Icons**: Lucide React for consistent iconography.
**Type Safety**: TypeScript, Zod for runtime validation, and Drizzle for database types.