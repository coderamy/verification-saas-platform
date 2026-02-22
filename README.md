# Verification SaaS Platform

A scalable email verification service built with microservices architecture, featuring a React frontend and NestJS backend services.

## 🚀 Features

- **Email Verification**: Single and batch email verification
- **User Authentication**: Secure JWT-based authentication with OAuth support
- **Billing Integration**: Stripe-powered subscription management
- **Real-time Progress**: Live verification progress tracking
- **Microservices Architecture**: Scalable backend with API Gateway pattern
- **Monitoring**: Prometheus metrics and Grafana dashboards
- **Queue Processing**: BullMQ for asynchronous task processing
- **Circuit Breaker**: Fault tolerance with circuit breaker pattern
- **Rate Limiting**: Redis-based rate limiting

## 🏗️ Architecture

```
┌─────────────────┐
│   Frontend     │  React + Vite + TailwindCSS
│   (Port 5173)  │
└────────┬────────┘
         │
         ▼
┌─────────────────────────────────────────────┐
│           API Gateway (Port 5000)           │
│  - Rate Limiting                             │
│  - Circuit Breaker                          │
│  - Request Routing                          │
│  - Auth Middleware                          │
└────────┬────────────────────────────────────┘
         │
    ┌────┴────┬──────────┬──────────────┐
    ▼         ▼          ▼              ▼
┌───────┐ ┌───────┐ ┌────────┐   ┌─────────┐
│ Auth  │ │Verification│ │ Billing │   │ Worker │
│ :5001 │ │ :5002   │ │ :5003  │   │ :5004  │
└───────┘ └───────┘ └────────┘   └─────────┘
    │         │          │              │
    └─────────┴──────────┴──────────────┘
         │
    ┌────┴────┐
    ▼         ▼
┌───────┐  ┌───────┐
│ Redis │  │  PG   │
└───────┘  └───────┘
```

## 📋 Prerequisites

- Node.js 20+
- Docker & Docker Compose
- npm or yarn
- Stripe Account (for billing)

## 🛠️ Quick Start

### 1. Clone and Install Dependencies

```
bash
# Install root dependencies
npm install

# Install all service dependencies
npm run install:all
```

### 2. Configure Environment Variables

Create `.env` file in the root directory:

```
env
# Database
DB_PASSWORD=postgres123

# Redis
REDIS_PASSWORD=redis123

# JWT
JWT_SECRET=your-secret-key

# Stripe
STRIPE_SECRET_KEY=sk_test_xxx
STRIPE_WEBHOOK_SECRET=whsec_xxx

# MinIO
MINIO_ROOT_USER=minioadmin
MINIO_ROOT_PASSWORD=minioadmin
MINIO_BUCKET=verification-files

# Internal API
INTERNAL_API_KEY=internal-service-key

# Grafana
GRAFANA_PASSWORD=admin123
```

### 3. Start Services

```
bash
# Start all services with Docker
docker-compose up -d

# Or start development servers
npm run dev
```

### 4. Access the Application

- **Frontend**: http://localhost:5173
- **API Gateway**: http://localhost:5000
- **Grafana**: http://localhost:3030 (admin/admin123)
- **Prometheus**: http://localhost:9090
- **Adminer**: http://localhost:8080
- **Redis Commander**: http://localhost:8081

## 📦 Project Structure

```
verification-saas-platform/
├── packages/
│   ├── frontend/              # React frontend
│   │   ├── src/
│   │   │   ├── components/   # Reusable UI components
│   │   │   ├── contexts/     # React contexts
│   │   │   ├── hooks/        # Custom hooks
│   │   │   ├── lib/          # API client
│   │   │   └── pages/        # Page components
│   │   └── ...
│   │
│   └── backend/
│       ├── api-gateway/       # API Gateway service
│       ├── auth-service/      # Authentication service
│       ├── verification-service/ # Email verification service
│       ├── billing-service/   # Billing service
│       └── shared/            # Shared utilities
│
├── docker/                    # Docker configuration
├── monitoring/               # Prometheus & Grafana config
└── docker-compose.yml        # Docker compose file
```

## 🔧 Available Scripts

```
bash
# Development
npm run dev                  # Start all services in development mode
npm run dev:frontend         # Start frontend only
npm run dev:backend          # Start backend services only

# Build
npm run build                # Build all packages
npm run build:frontend       # Build frontend
npm run build:services       # Build all backend services

# Docker
docker-compose up -d         # Start all containers
docker-compose down          # Stop all containers
docker-compose build         # Build all images

# Testing
npm run test                 # Run tests
npm run lint                # Run linting
```

## 🔌 API Endpoints

### Authentication
- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - User login
- `POST /api/v1/auth/refresh` - Refresh token
- `GET /api/v1/auth/me` - Get current user

### Verification
- `POST /api/v1/verification/verify` - Verify single email
- `POST /api/v1/verification/verify/batch` - Batch verify emails
- `GET /api/v1/verification/status/:id` - Get verification status
- `GET /api/v1/verification/history` - Get verification history

### Billing
- `GET /api/v1/billing/subscription/:companyId` - Get subscription
- `POST /api/v1/billing/subscription` - Create subscription
- `GET /api/v1/billing/payment-methods` - Get payment methods
- `POST /api/v1/billing/payment-method` - Add payment method
- `GET /api/v1/billing/invoices/:companyId` - Get invoices

## 🧪 Tech Stack

### Frontend
- React 18
- TypeScript
- Vite
- TailwindCSS
- Framer Motion
- React Router v6
- React Hook Form + Zod

### Backend
- NestJS
- TypeScript
- PostgreSQL
- Redis
- BullMQ
- JWT
- TypeORM
- Class Validator

### Infrastructure
- Docker
- Prometheus
- Grafana
- MinIO (S3-compatible storage)

## 📄 License

MIT License - feel free to use this project for any purpose.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request
