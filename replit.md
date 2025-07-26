# Poetry Translator Application

## Overview

This is a full-stack web application that allows users to translate Arabic poetry lines to multiple target languages using three AI models (OpenAI, Anthropic, Mistral). The application features a drag-and-drop interface with a retro 90s aesthetic where users can drag Arabic poem lines to get three different translation styles: literal, poetic, and modern adaptations.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript and Vite for development
- **UI Library**: Shadcn/UI components built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Language**: TypeScript with ES modules
- **API Style**: RESTful API design
- **Storage**: In-memory storage with fallback to PostgreSQL via Drizzle ORM
- **External Services**: OpenAI GPT-4o for translation services

### Build System
- **Development**: Vite dev server with HMR and React Fast Refresh
- **Production**: Vite build + esbuild for server bundling
- **TypeScript**: Strict mode enabled with path mapping

## Key Components

### Core Features
1. **Poetry Line Display**: Shows Shakespeare's Sonnet 18 lines as draggable elements
2. **Translation Interface**: Drag-and-drop zone for translation requests
3. **Translation Results**: Displays three translation types (literal, poetic, modern)
4. **Status Tracking**: Real-time status updates for AI translation progress

### Data Models
- **PoemLine**: Contains poem text and line numbers
- **Translation**: Stores original text with three translation variants
- **User**: Basic user model (prepared for future authentication)

### API Endpoints
- `GET /api/poem-lines`: Retrieves all available poem lines
- `POST /api/translate`: Translates text and returns three variants

## Data Flow

1. **Initial Load**: Client fetches poem lines from server
2. **Translation Request**: User drags poem line to translation area
3. **AI Processing**: Server checks cache, then calls OpenAI API if needed
4. **Response Handling**: Client receives and displays translation results
5. **Caching**: Server stores translations to avoid duplicate API calls

## External Dependencies

### Key Libraries
- **@neondatabase/serverless**: PostgreSQL client for Neon database
- **drizzle-orm**: Type-safe SQL ORM with PostgreSQL dialect
- **openai**: Official OpenAI API client for GPT-4o translations
- **@tanstack/react-query**: Server state management and caching
- **@radix-ui/***: Headless UI components for accessibility

### Development Tools
- **Vite**: Build tool with React plugin and runtime error overlay
- **@replit/vite-plugin-cartographer**: Replit-specific development features
- **tsx**: TypeScript execution for development server

## Deployment Strategy

### Environment Configuration
- **DATABASE_URL**: PostgreSQL connection string (required for production)
- **OPENAI_API_KEY**: OpenAI API key for translation services
- **NODE_ENV**: Environment mode (development/production)

### Build Process
1. **Client Build**: Vite builds React app to `dist/public`
2. **Server Build**: esbuild bundles Express server to `dist/index.js`
3. **Static Serving**: Express serves built client files in production
4. **Vercel Deployment**: Configured with vercel.json for serverless functions

### Storage Strategy
- **Development**: In-memory storage with pre-loaded Arabic poetry lines
- **Production**: PostgreSQL database via Drizzle ORM
- **Migrations**: Drizzle Kit manages database schema changes

### Responsive Design
- **Desktop**: Vertical split-screen layout with dividing line
- **Mobile**: Horizontal layout (top/bottom) for better mobile experience
- **Typography**: Times New Roman font throughout for retro 90s aesthetic

### Scaling Considerations
- Translation caching reduces AI API calls across all three models
- Stateless server design allows horizontal scaling
- Database connection pooling for production workloads
- Multi-model AI fallback strategy for reliability