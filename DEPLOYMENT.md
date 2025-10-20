# 🚀 GaneshXploit AI IDE - Deployment Guide

Complete guide for deploying your AI-powered IDE to production environments.

## 🌐 Deployment Options

### Option 1: Vercel + Railway (Recommended)
- **Frontend**: Vercel (Next.js optimized)
- **Backend**: Railway (Node.js with PostgreSQL)
- **Database**: Railway PostgreSQL
- **Redis**: Railway Redis

### Option 2: AWS Full Stack
- **Frontend**: AWS Amplify
- **Backend**: AWS ECS/Fargate
- **Database**: AWS RDS PostgreSQL
- **Redis**: AWS ElastiCache
- **Storage**: AWS S3

### Option 3: Self-Hosted
- **Server**: VPS (DigitalOcean, Linode, etc.)
- **Containerization**: Docker + Docker Compose
- **Reverse Proxy**: Nginx
- **SSL**: Let's Encrypt

## 🔧 Pre-Deployment Checklist

### Environment Variables
```bash
# Frontend Production Variables
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=super-long-random-secret-for-production
GITHUB_ID=your-github-oauth-client-id
GITHUB_SECRET=your-github-oauth-client-secret
NEXT_PUBLIC_API_URL=https://api.your-domain.com
NEXT_PUBLIC_WS_URL=wss://api.your-domain.com

# Backend Production Variables
NODE_ENV=production
PORT=8000
DATABASE_URL=postgresql://user:password@host:5432/database
REDIS_URL=redis://user:password@host:6379
JWT_SECRET=super-long-random-jwt-secret-for-production
OPENAI_API_KEY=your-openai-api-key
CORS_ORIGIN=https://your-domain.com
```

### Security Configuration
- [ ] Strong JWT secrets (64+ characters)
- [ ] Secure database passwords
- [ ] HTTPS/WSS only in production
- [ ] Rate limiting configured
- [ ] CORS properly configured
- [ ] Environment variables secured

## 🚀 Vercel + Railway Deployment

### Step 1: Deploy Backend to Railway

1. **Create Railway Account**: [railway.app](https://railway.app)

2. **Create New Project**:
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login to Railway
railway login

# Initialize project
railway init
```

3. **Add Services**:
```bash
# Add PostgreSQL
railway add postgresql

# Add Redis
railway add redis

# Deploy backend
railway up
```

4. **Configure Environment Variables**:
- Go to Railway dashboard
- Select your project
- Add all backend environment variables
- Set `DATABASE_URL` and `REDIS_URL` from Railway services

### Step 2: Deploy Frontend to Vercel

1. **Create Vercel Account**: [vercel.com](https://vercel.com)

2. **Deploy via GitHub**:
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy from frontend directory
cd frontend
vercel --prod
```

3. **Configure Environment Variables**:
- Go to Vercel dashboard
- Project Settings → Environment Variables
- Add all frontend environment variables
- Update `NEXT_PUBLIC_API_URL` to Railway backend URL

### Step 3: Update GitHub OAuth

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Update OAuth App settings:
   - **Homepage URL**: `https://your-vercel-domain.vercel.app`
   - **Authorization callback URL**: `https://your-vercel-domain.vercel.app/api/auth/callback/github`

## 🏗️ AWS Deployment

### Step 1: Setup AWS Infrastructure

```bash
# Install AWS CLI
aws configure

# Create S3 bucket for static assets
aws s3 mb s3://ganeshxploit-ide-assets

# Create RDS PostgreSQL instance
aws rds create-db-instance \
  --db-instance-identifier ganeshxploit-ide-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --master-username ganesh \
  --master-user-password your-secure-password \
  --allocated-storage 20
```

### Step 2: Deploy Backend to ECS

1. **Create Dockerfile** (already included in backend):
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 8000
CMD ["npm", "start"]
```

2. **Build and Push to ECR**:
```bash
# Create ECR repository
aws ecr create-repository --repository-name ganeshxploit-ide-backend

# Build and push Docker image
docker build -t ganeshxploit-ide-backend ./backend
docker tag ganeshxploit-ide-backend:latest $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/ganeshxploit-ide-backend:latest
docker push $AWS_ACCOUNT_ID.dkr.ecr.$AWS_REGION.amazonaws.com/ganeshxploit-ide-backend:latest
```

3. **Create ECS Service**:
```bash
# Create ECS cluster
aws ecs create-cluster --cluster-name ganeshxploit-ide

# Create task definition and service (use AWS Console or CloudFormation)
```

### Step 3: Deploy Frontend to Amplify

```bash
# Install Amplify CLI
npm install -g @aws-amplify/cli

# Initialize Amplify
cd frontend
amplify init

# Add hosting
amplify add hosting

# Deploy
amplify publish
```

## 🐳 Self-Hosted Docker Deployment

### Step 1: Prepare Server

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker and Docker Compose
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh
sudo curl -L "https://github.com/docker/compose/releases/download/v2.20.0/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# Install Nginx
sudo apt install nginx -y
```

### Step 2: Production Docker Compose

Create `docker-compose.prod.yml`:
```yaml
version: '3.8'

services:
  frontend:
    build:
      context: ./frontend
      dockerfile: Dockerfile.prod
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
    depends_on:
      - backend

  backend:
    build:
      context: ./backend
      dockerfile: Dockerfile
    ports:
      - "8000:8000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://ganesh:${POSTGRES_PASSWORD}@postgres:5432/ganeshxploit_ide
      - REDIS_URL=redis://redis:6379
    depends_on:
      - postgres
      - redis

  postgres:
    image: postgres:15
    environment:
      - POSTGRES_DB=ganeshxploit_ide
      - POSTGRES_USER=ganesh
      - POSTGRES_PASSWORD=${POSTGRES_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - frontend
      - backend

volumes:
  postgres_data:
  redis_data:
```

### Step 3: Nginx Configuration

Create `nginx.conf`:
```nginx
events {
    worker_connections 1024;
}

http {
    upstream frontend {
        server frontend:3000;
    }

    upstream backend {
        server backend:8000;
    }

    server {
        listen 80;
        server_name your-domain.com;
        return 301 https://$server_name$request_uri;
    }

    server {
        listen 443 ssl http2;
        server_name your-domain.com;

        ssl_certificate /etc/nginx/ssl/cert.pem;
        ssl_certificate_key /etc/nginx/ssl/key.pem;

        location / {
            proxy_pass http://frontend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        location /api/ {
            proxy_pass http://backend;
            proxy_set_header Host $host;
            proxy_set_header X-Real-IP $remote_addr;
        }

        location /socket.io/ {
            proxy_pass http://backend;
            proxy_http_version 1.1;
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection "upgrade";
            proxy_set_header Host $host;
        }
    }
}
```

### Step 4: SSL Certificate

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx -y

# Get SSL certificate
sudo certbot --nginx -d your-domain.com

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

## 📊 Monitoring & Maintenance

### Health Checks

```bash
# Backend health check
curl https://api.your-domain.com/health

# Frontend health check
curl https://your-domain.com

# Database connection test
docker exec -it postgres_container psql -U ganesh -d ganeshxploit_ide -c "SELECT 1;"
```

### Logging

```bash
# View application logs
docker-compose logs -f backend
docker-compose logs -f frontend

# System logs
sudo journalctl -u nginx -f
sudo journalctl -u docker -f
```

### Backup Strategy

```bash
# Database backup
docker exec postgres_container pg_dump -U ganesh ganeshxploit_ide > backup_$(date +%Y%m%d).sql

# Automated backup script
#!/bin/bash
DATE=$(date +%Y%m%d_%H%M%S)
docker exec postgres_container pg_dump -U ganesh ganeshxploit_ide | gzip > /backups/db_backup_$DATE.sql.gz
aws s3 cp /backups/db_backup_$DATE.sql.gz s3://your-backup-bucket/
```

## 🔧 Performance Optimization

### Frontend Optimization
- Enable gzip compression
- Use CDN for static assets
- Implement service worker caching
- Optimize bundle size

### Backend Optimization
- Enable Redis caching
- Use connection pooling
- Implement rate limiting
- Monitor API response times

### Database Optimization
- Create proper indexes
- Regular VACUUM and ANALYZE
- Monitor query performance
- Set up read replicas if needed

## 🚨 Troubleshooting

### Common Issues

1. **CORS Errors**:
   - Check `CORS_ORIGIN` environment variable
   - Verify domain matches exactly

2. **WebSocket Connection Failed**:
   - Ensure WSS is used in production
   - Check firewall settings
   - Verify proxy configuration

3. **Database Connection Issues**:
   - Check `DATABASE_URL` format
   - Verify network connectivity
   - Check PostgreSQL logs

4. **High Memory Usage**:
   - Monitor Docker container resources
   - Implement memory limits
   - Check for memory leaks

### Performance Monitoring

```bash
# Monitor resource usage
docker stats

# Check application metrics
curl https://api.your-domain.com/health

# Database performance
docker exec postgres_container psql -U ganesh -d ganeshxploit_ide -c "SELECT * FROM pg_stat_activity;"
```

## 📈 Scaling Considerations

### Horizontal Scaling
- Load balancer for multiple backend instances
- Database read replicas
- Redis cluster for session storage
- CDN for global content delivery

### Vertical Scaling
- Increase server resources
- Optimize database configuration
- Tune application performance
- Monitor and adjust limits

---

*This deployment guide covers the most common scenarios. Choose the option that best fits your requirements, budget, and technical expertise.*
