# Builder stage
FROM node:22-alpine AS builder

WORKDIR /usr/src/app

# Copy root package.json and package-lock.json for workspaces
COPY package.json package-lock.json ./

# Copy all service package.json files for workspace resolution
COPY packages/backend/api-gateway/package.json packages/backend/api-gateway/
COPY packages/backend/auth-service/package.json packages/backend/auth-service/
COPY packages/backend/verification-service/package.json packages/backend/verification-service/
COPY packages/backend/billing-service/package.json packages/backend/billing-service/
COPY packages/backend/shared/package.json packages/backend/shared/

# Install dependencies (will link workspaces)
RUN npm install

# Copy tsconfig files
COPY packages/backend/verification-service/tsconfig*.json packages/backend/verification-service/
COPY packages/backend/shared/tsconfig*.json packages/backend/shared/
COPY packages/backend/verification-service/nest-cli.json packages/backend/verification-service/

# Copy shared package source
COPY packages/backend/shared/src packages/backend/shared/src

# Build shared package
WORKDIR /usr/src/app/packages/backend/shared
RUN npm run build

# Return to root and copy service source
WORKDIR /usr/src/app

# Copy service source
COPY packages/backend/verification-service/src packages/backend/verification-service/src

# Build the service
WORKDIR /usr/src/app/packages/backend/verification-service
RUN npm run build


# Production stage
FROM node:22-alpine

WORKDIR /usr/src/app

# Copy root package.json for production deps
COPY package.json package-lock.json ./

# Copy service package.json
COPY packages/backend/verification-service/package.json packages/backend/verification-service/

# Copy shared package.json
COPY packages/backend/shared/package.json packages/backend/shared/
COPY --from=builder /usr/src/app/packages/backend/shared/dist packages/backend/shared/dist

# Install production dependencies
RUN npm install --omit=dev && npm cache clean --force

# Copy built application from builder
COPY --from=builder /usr/src/app/packages/backend/verification-service/dist ./dist

# Create logs directory
RUN mkdir -p logs

# Expose port
EXPOSE 5002

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD node -e "require('http').get('http://localhost:5002/health', (r) => {r.statusCode === 200 ? process.exit(0) : process.exit(1)})"

# Start the application
CMD ["node", "dist/main.js"]
