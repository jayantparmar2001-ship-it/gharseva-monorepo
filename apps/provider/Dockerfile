# Build Stage (run with docker build context at monorepo root)
FROM node:20-slim AS builder

WORKDIR /app

COPY package.json ./
COPY packages/shared/package.json ./packages/shared/
COPY apps/admin/package.json ./apps/admin/
COPY apps/provider/package.json ./apps/provider/
COPY apps/customer/package.json ./apps/customer/

RUN npm install

COPY packages/shared ./packages/shared
COPY apps/provider ./apps/provider

RUN npm --workspace=@gharseva/provider run build:web

# Production Stage (Nginx)
FROM nginx:alpine

RUN rm -rf /usr/share/nginx/html/*
COPY --from=builder /app/apps/provider/dist /usr/share/nginx/html
COPY apps/provider/nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
