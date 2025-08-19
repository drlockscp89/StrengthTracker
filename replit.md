# Overview

This is a full-stack strength training application built with React, TypeScript, and Express. The app allows users to track their workouts, log exercises with sets and reps, view progress over time, and maintain a workout history. It features a modern mobile-first design with responsive layouts and real-time data synchronization.

# User Preferences

Preferred communication style: Simple, everyday language.
User Interface: Simple and easy for anyone to use.
Exercise Focus: Strict adherence to the 8 specified strength training exercises.
Workflow Preference: Select day → see exercises → select individual exercises → input data → mark complete → track progression.

# System Architecture

## Frontend Architecture
- **React with TypeScript**: Modern component-based UI built with functional components and hooks
- **Vite**: Fast development server and build tool for optimal performance
- **Wouter**: Lightweight client-side routing for navigation between workout, progress, and history pages
- **TanStack Query**: Server state management for caching, synchronization, and optimistic updates
- **Tailwind CSS + shadcn/ui**: Utility-first styling with pre-built accessible components
- **Mobile-First Design**: Responsive layout with bottom navigation for mobile devices

## Backend Architecture
- **Express.js**: RESTful API server handling workout and exercise operations
- **TypeScript**: Type-safe server-side development with shared schemas
- **In-Memory Storage**: Development storage solution with interface for easy database migration
- **Middleware Stack**: Request logging, JSON parsing, and error handling

## Data Architecture
- **Drizzle ORM**: Type-safe database toolkit configured for PostgreSQL
- **Shared Schema**: Common TypeScript types between frontend and backend using Zod validation
- **Three-Table Design**:
  - `workouts`: Individual workout sessions with date and completion status
  - `exercise_types`: Master list of exercises (squats, deadlifts, etc.) with metadata
  - `exercises`: Exercise instances within workouts containing sets, reps, and weight

## State Management
- **TanStack Query**: Handles all server state with automatic caching and background updates
- **Local Component State**: React hooks for form inputs and UI interactions
- **Optimistic Updates**: Immediate UI feedback while API calls process in background

## API Design
- **RESTful Endpoints**: Standard HTTP methods for CRUD operations
- **Date-Based Queries**: Fetch workouts by specific date for daily tracking
- **Nested Resources**: Exercise data embedded within workout responses
- **Error Handling**: Consistent error responses with proper HTTP status codes

# External Dependencies

## Database
- **Neon Database**: Serverless PostgreSQL configured via DATABASE_URL environment variable
- **Drizzle Kit**: Database migrations and schema management

## UI Components
- **Radix UI**: Headless, accessible component primitives for complex interactions
- **Lucide React**: Icon library for consistent visual elements
- **React Hook Form**: Form validation and submission handling

## Development Tools
- **ESBuild**: Fast bundling for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration
- **TSX**: TypeScript execution for development server

## Styling
- **Google Fonts**: Custom typography with Architects Daughter, DM Sans, Fira Code, and Geist Mono
- **CSS Variables**: Dynamic theming system with light/dark mode support