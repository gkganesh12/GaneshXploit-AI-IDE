# 🚀 GaneshXploit AI IDE - Setup Guide

A comprehensive setup guide to get your AI-powered IDE up and running.

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher) - [Download here](https://nodejs.org/)
- **npm** (v9 or higher) - Comes with Node.js
- **Docker** - [Download here](https://www.docker.com/get-started)
- **Git** - [Download here](https://git-scm.com/)

## 🛠️ Installation Steps

### 1. Clone and Setup

```bash
# Navigate to your project directory
cd "/Users/ganesh_khetawat/Downloads/Ganesh's AI IDE"

# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

### 2. Environment Configuration

#### Frontend Environment (.env.local)
```bash
# Copy the example file
cp frontend/.env.example frontend/.env.local

# Edit the file with your values
nano frontend/.env.local
```

Required variables:
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-key-here-make-it-long-and-random
GITHUB_ID=your-github-oauth-client-id
GITHUB_SECRET=your-github-oauth-client-secret
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

#### Backend Environment (.env)
```bash
# Copy the example file
cp backend/.env.example backend/.env

# Edit the file with your values
nano backend/.env
```

Required variables:
```env
PORT=8000
NODE_ENV=development
DATABASE_URL="postgresql://ganesh:ganesh123@localhost:5432/ganeshxploit_ide?schema=public"
REDIS_URL="redis://localhost:6379"
JWT_SECRET=your-super-secret-jwt-key-here-make-it-very-long-and-random
OPENAI_API_KEY=your-openai-api-key-here
CORS_ORIGIN=http://localhost:3000
```

### 3. GitHub OAuth Setup

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click "New OAuth App"
3. Fill in the details:
   - **Application name**: GaneshXploit AI IDE
   - **Homepage URL**: http://localhost:3000
   - **Authorization callback URL**: http://localhost:3000/api/auth/callback/github
4. Copy the Client ID and Client Secret to your `.env.local` file

### 4. OpenAI API Setup (Optional but Recommended)

1. Go to [OpenAI API Keys](https://platform.openai.com/api-keys)
2. Create a new API key
3. Add it to your backend `.env` file as `OPENAI_API_KEY`

### 5. Database Setup

#### Option A: Using Docker (Recommended)
```bash
# Start the database and services
npm run docker:up

# Wait for services to start (about 30 seconds)
# Check if services are running
docker ps
```

#### Option B: Local PostgreSQL
If you prefer to use a local PostgreSQL installation:
```bash
# Install PostgreSQL (macOS)
brew install postgresql
brew services start postgresql

# Create database and user
createdb ganeshxploit_ide
psql ganeshxploit_ide -c "CREATE USER ganesh WITH PASSWORD 'ganesh123';"
psql ganeshxploit_ide -c "GRANT ALL PRIVILEGES ON DATABASE ganeshxploit_ide TO ganesh;"
```

### 6. Build Shared Package

```bash
# Build the shared types and utilities
cd shared
npm run build
cd ..
```

## 🚀 Running the Application

### Development Mode

#### Option 1: Run Everything Together
```bash
# Start all services (database, backend, frontend)
npm run dev
```

#### Option 2: Run Services Individually

**Terminal 1 - Database Services:**
```bash
npm run docker:up
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - Frontend:**
```bash
cd frontend
npm run dev
```

### Access the Application

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:8000
- **Health Check**: http://localhost:8000/health

## 🔧 Configuration Options

### AI Configuration

The IDE supports multiple AI providers:

1. **OpenAI GPT-4** (Recommended)
   - Set `OPENAI_API_KEY` in backend `.env`
   - Provides the best code completion and chat experience

2. **Local Ollama** (Privacy-focused)
   - Install Ollama: `curl -fsSL https://ollama.ai/install.sh | sh`
   - Pull a code model: `ollama pull codellama:7b`
   - Set `OLLAMA_BASE_URL=http://localhost:11434` in backend `.env`

### Code Execution

For secure code execution, the IDE uses Docker containers:

1. **Production**: Automatic Docker sandboxing
2. **Development**: Mock execution (for safety)

To enable real code execution in development:
```env
# In backend/.env
NODE_ENV=production
DOCKER_HOST=unix:///var/run/docker.sock
```

## 🐛 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Kill processes on ports 3000 and 8000
lsof -ti:3000 | xargs kill -9
lsof -ti:8000 | xargs kill -9
```

#### 2. Docker Issues
```bash
# Restart Docker services
npm run docker:down
npm run docker:up

# Check Docker logs
npm run docker:logs
```

#### 3. Database Connection Issues
```bash
# Check if PostgreSQL is running
docker ps | grep postgres

# Reset database
npm run docker:down
docker volume rm ganeshsaiide_postgres_data
npm run docker:up
```

#### 4. Node Modules Issues
```bash
# Clean and reinstall
npm run clean
npm run install:all
```

#### 5. TypeScript Errors
```bash
# Rebuild shared package
cd shared
npm run build
cd ..

# Restart TypeScript server in your IDE
```

### Environment Verification

Run this script to verify your setup:

```bash
# Check Node.js version
node --version  # Should be v18+

# Check npm version
npm --version   # Should be v9+

# Check Docker
docker --version
docker ps

# Test API connection
curl http://localhost:8000/health

# Test frontend
curl http://localhost:3000
```

## 📚 Next Steps

Once everything is running:

1. **Sign in** with your GitHub account at http://localhost:3000
2. **Create a new project** or use the default welcome project
3. **Try AI features**:
   - Type code and press `Ctrl+Space` for AI completion
   - Select code and press `Ctrl+K` for AI explanation
   - Use the AI chat panel for coding questions
4. **Explore collaboration** by opening multiple browser tabs

## 🔒 Security Notes

- The `.env` files contain sensitive information - never commit them to version control
- In production, use strong, unique secrets for all keys
- The Docker code execution is sandboxed, but always review code before running
- GitHub OAuth tokens are handled securely through NextAuth.js

## 📞 Support

If you encounter issues:

1. Check the [troubleshooting section](#troubleshooting) above
2. Review the logs in your terminal
3. Ensure all environment variables are set correctly
4. Verify that all services are running (`docker ps`, `curl` tests)

## 🎉 Success!

If you see the GaneshXploit AI IDE interface and can sign in with GitHub, congratulations! You now have a fully functional AI-powered coding environment.

Happy coding! 🚀
