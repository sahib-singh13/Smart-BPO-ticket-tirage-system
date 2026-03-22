# SMART-BPO-ANALYSIS

Smart BPO Analysis is a local-first, event-driven ticket triage system that routes customer requests through an API gateway, streams them to an AI worker, and serves live insights to agents and customers.

**What you get**
- Customer portal to register/login and submit tickets
- Agent dashboard with live ticket queue, sentiment, and category
- API Gateway with JWT auth + role-based access control
- AI worker that classifies tickets and scores severity
- Kafka-based async processing and Redis caching
- MongoDB for tickets, MySQL (Prisma) for users & refresh tokens
- Optional NGINX load balancing across API gateway instances

**Repository Layout**
- `frontend/customer-portal` React + Vite customer intake UI
- `frontend/agent-dashboard` React + Vite agent console
- `backend/services/api-gateway` Express API + auth + tickets
- `backend/services/ai-worker` Kafka consumer + AI classification
- `backend/packages/*` Shared config, logger, types
- `backend/infra/nginx/nginx.conf` Sample load balancer

**Architecture Overview**
```
Customer Portal  --->  API Gateway  ---->  MongoDB (tickets)
                       |    |             MySQL (users, refresh tokens)
                       |    |             Redis (ticket cache)
                       |    |
                       |    +--> Kafka topic: new-ticket
                       |
                       +--> Agent Dashboard (reads /tickets)

Kafka consumer (AI Worker) ---> Analyze (Gemini or heuristic)
                               ---> Update ticket (Mongo)
                               ---> Invalidate Redis cache
```

**Core Flow**
1. Customer registers/logs in and creates a ticket.
2. API Gateway stores the ticket in MongoDB and publishes `new-ticket` to Kafka.
3. AI Worker consumes the message, classifies the ticket, and updates sentiment/category.
4. Agent Dashboard fetches the sorted queue (Redis cached) and displays the latest data.

**Tech Stack**
- Backend: Node.js, Express, Prisma, Mongoose, KafkaJS, Redis
- Frontend: React, Vite, TailwindCSS
- AI: Gemini via `@google/genai` with JSON-schema responses
- Infra: NGINX (optional), Kafka, MongoDB, MySQL, Redis

**Services**
- API Gateway (`backend/services/api-gateway`): Auth (register/login/refresh with JWT), ticket create/list, users in MySQL, tickets in MongoDB, publishes `new-ticket` to Kafka, caches ticket list in Redis (15s TTL).
- AI Worker (`backend/services/ai-worker`): Consumes `new-ticket`, runs Gemini classification (category + severity) with heuristic fallback, updates MongoDB ticket analysis, invalidates Redis cache to refresh the agent queue.

**API Endpoints**
- `GET /health` - Health check
- `POST /api/auth/register` - `{ email, password, role }`
- `POST /api/auth/login` - `{ email, password }`
- `POST /api/auth/refresh` - `{ refreshToken }`
- `POST /api/tickets` - `{ customerName, description }` (Customer only)
- `GET /api/tickets` - Lists tickets (Agent only)

**Environment Configuration**
Backend services use dotenv. Populate these files before running:
- `backend/services/api-gateway/.env`
- `backend/services/ai-worker/.env`

Reference template: `.env.example`

Required variables (high level):
- `JWT_ACCESS_SECRET`
- `DATABASE_URL` (MySQL)
- `MONGO_URI`
- `REDIS_URL`
- `KAFKA_BROKERS`
- `AI_PROVIDER` and `GEMINI_API_KEY` (for Gemini)

Frontend config:
- `frontend/customer-portal/.env`
- `frontend/agent-dashboard/.env`
- `VITE_API_BASE` (defaults to `http://localhost`)

Note: keep real secrets out of version control and rotate any exposed keys.

**Local Development**
Prerequisites:
- Node.js 18+
- MySQL, MongoDB, Redis, Kafka running locally

Install dependencies at the repo root:
```
npm install
```

Run the API Gateway:
```
cd backend/services/api-gateway
npm run prisma:generate
npm run prisma:migrate
npm run dev
```

Run the AI Worker:
```
cd backend/services/ai-worker
npm run dev
```

Run the Customer Portal:
```
cd frontend/customer-portal
npm run dev
```

Run the Agent Dashboard:
```
cd frontend/agent-dashboard
npm run dev
```

Optional: NGINX load balancer config at `backend/infra/nginx/nginx.conf` routes `/api/*` to two gateway instances on ports `3001` and `3002`.

**Ticket Data Model**
- Stored in MongoDB
- Fields: `customerName`, `description`, `status`, `sentimentScore`, `category`
- Status values: `Pending`, `Open`, `Resolved`
- AI Worker sets category and sentiment score, then switches status to `Open`

**Auth Model**
- Users and refresh tokens are stored in MySQL via Prisma
- Access tokens are JWTs (short-lived)
- Refresh tokens are hashed and stored with expiry + revocation

**Caching**
- `/api/tickets` list is cached in Redis for 15 seconds
- AI Worker invalidates the cache when it updates a ticket

**Scripts**
- Root: `npm run lint` and `npm run test` are placeholders
- API Gateway: `npm run dev`, `npm run prisma:generate`, `npm run prisma:migrate`
- AI Worker: `npm run dev`
- Frontend apps: `npm run dev`, `npm run build`, `npm run preview`
