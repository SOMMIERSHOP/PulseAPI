# PulseAPI

A clean API starter template with authentication, RBAC, validation, logging, rate limiting, and docs.

## Features

- Authentication with JWT access and refresh tokens
- Role-based access control (RBAC)
- Request validation with Zod
- Structured logging with Pino
- Rate limiting
- API documentation with OpenAPI/Swagger
- Health endpoints
- Example domain (Projects/Tasks)

## Tech Stack

- Backend: TypeScript with Fastify
- Database: PostgreSQL with Prisma ORM
- Auth: bcrypt + JWT
- Validation: Zod
- Docs: OpenAPI via fastify-swagger
- Logging: Pino
- Rate Limiting: @fastify/rate-limit

## Getting Started

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up database: `docker-compose up -d` (for local Postgres)
4. Set up environment: `cp .env.example .env` and update values
5. Run Prisma migrations: `npm run prisma:migrate`
6. Generate Prisma client: `npm run prisma:generate`
7. Start development server: `npm run dev`

## API Documentation

Visit `/docs` for Swagger UI.

### Authentication

- **POST /v1/auth/signup** - Register a new user
- **POST /v1/auth/login** - Login and get tokens
- **POST /v1/auth/refresh** - Refresh access token
- **POST /v1/auth/logout** - Logout and revoke token
- **GET /v1/me** - Get current user info (requires auth)

### Projects

- **POST /v1/projects** - Create a project
- **GET /v1/projects** - List user's projects
- **GET /v1/projects/:id** - Get project details
- **PATCH /v1/projects/:id** - Update project
- **DELETE /v1/projects/:id** - Delete project
- **POST /v1/projects/:id/tasks** - Create task in project
- **PATCH /v1/tasks/:id** - Update task
- **DELETE /v1/tasks/:id** - Delete task

### Admin

- **GET /v1/admin/users** - List all users (ADMIN only)

## Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run test` - Run tests
- `npm run lint` - Lint code
- `npm run format` - Format code
- `npm run prisma:migrate` - Run database migrations
- `npm run prisma:generate` - Generate Prisma client
- `npm run prisma:studio` - Open Prisma Studio

## License

MIT