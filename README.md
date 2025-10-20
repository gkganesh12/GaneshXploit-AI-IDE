# 🚀 GaneshXploit AI IDE

A full-fledged AI-powered coding IDE with intelligent autocomplete, debugging, documentation generation, and real-time chat-based assistance.

## ✨ Features

- 💬 **AI Coding Assistant** - Context-aware code completion and explanations
- ⚙️ **Full IDE Functionality** - Syntax highlighting, file explorer, integrated terminal
- 🤝 **Real-time Collaboration** - Multi-user editing with WebSocket sync
- 🐳 **Code Execution** - Sandboxed Docker environments for safe code running
- 🔐 **Authentication** - GitHub OAuth integration
- 📦 **Smart Add-ons** - Auto-documentation, test generation, debugging

## 🛠️ Tech Stack

### Frontend
- **Framework**: Next.js 14 + React 18
- **Editor**: Monaco Editor (VS Code engine)
- **Styling**: Tailwind CSS + ShadCN UI
- **State**: Zustand
- **Real-time**: Socket.io client

### Backend
- **Runtime**: Node.js + Express
- **Database**: PostgreSQL + Prisma
- **AI**: OpenAI GPT-4 / Local Ollama
- **Execution**: Docker sandbox
- **Real-time**: Socket.io server
- **Auth**: NextAuth.js

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Docker & Docker Compose
- PostgreSQL (or use Docker)

### Installation

1. **Clone and install dependencies**
```bash
# Install frontend dependencies
cd frontend
npm install

# Install backend dependencies
cd ../backend
npm install
```

2. **Environment Setup**
```bash
# Copy environment files
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env

# Edit the .env files with your API keys and database URLs
```

3. **Start the development environment**
```bash
# Start database and services
docker-compose up -d

# Start backend (terminal 1)
cd backend
npm run dev

# Start frontend (terminal 2)
cd frontend
npm run dev
```

4. **Access the IDE**
- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- Database: localhost:5432

## 📁 Project Structure

```
ganeshxploit-ai-ide/
├── frontend/                 # Next.js React frontend
│   ├── components/          # Reusable UI components
│   ├── pages/              # Next.js pages
│   ├── hooks/              # Custom React hooks
│   ├── lib/                # Utilities and configurations
│   └── styles/             # Global styles
├── backend/                 # Node.js Express backend
│   ├── src/
│   │   ├── routes/         # API routes
│   │   ├── services/       # Business logic
│   │   ├── middleware/     # Express middleware
│   │   └── utils/          # Helper functions
│   ├── prisma/             # Database schema and migrations
│   └── docker/             # Code execution containers
├── shared/                  # Shared types and utilities
├── docker-compose.yml       # Development environment
└── docs/                   # Documentation
```

## 🔧 Configuration

### Required Environment Variables

**Frontend (.env.local)**
```env
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-secret-key
GITHUB_ID=your-github-oauth-id
GITHUB_SECRET=your-github-oauth-secret
NEXT_PUBLIC_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=ws://localhost:8000
```

**Backend (.env)**
```env
DATABASE_URL=postgresql://user:password@localhost:5432/ganeshxploit_ide
OPENAI_API_KEY=your-openai-api-key
JWT_SECRET=your-jwt-secret
REDIS_URL=redis://localhost:6379
PORT=8000
```

## 🎯 Development Roadmap

- [x] Project structure and setup
- [x] Frontend with Monaco Editor
- [x] Backend API with Socket.io
- [x] AI integration (OpenAI/Ollama)
- [ ] Authentication system
- [ ] Docker code execution
- [ ] Git integration
- [ ] Real-time collaboration
- [ ] Documentation generator
- [ ] Plugin system

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

MIT License - see LICENSE file for details
