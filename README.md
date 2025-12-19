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
3. Set up environment: `cp .env.example .env` and update values
4. Set up database: `npm run prisma:migrate`
5. Start development server: `npm run dev`

## API Documentation

Visit `/docs` for Swagger UI.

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