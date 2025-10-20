# 🔌 GaneshXploit AI IDE - API Documentation

Complete API reference for the GaneshXploit AI IDE backend services.

## 🌐 Base URLs

- **Development**: `http://localhost:8000`
- **Production**: `https://api.your-domain.com`

## 🔐 Authentication

All API endpoints (except auth endpoints) require authentication via JWT token.

### Headers
```http
Authorization: Bearer <jwt_token>
Content-Type: application/json
```

### Error Responses
```json
{
  "success": false,
  "error": {
    "message": "Authentication required",
    "code": "UNAUTHORIZED"
  }
}
```

## 📋 API Endpoints

### 🔑 Authentication

#### POST /api/auth/github
Authenticate with GitHub OAuth code.

**Request Body:**
```json
{
  "code": "github_oauth_code",
  "state": "optional_state"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "email": "user@example.com",
      "name": "User Name",
      "avatar": "https://github.com/user.png",
      "githubId": "github123"
    },
    "token": "jwt_token_here"
  }
}
```

#### POST /api/auth/verify
Verify JWT token validity.

**Request Body:**
```json
{
  "token": "jwt_token_here"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "1",
      "email": "user@example.com",
      "name": "User Name"
    },
    "valid": true
  }
}
```

#### POST /api/auth/refresh
Refresh JWT token.

**Request Body:**
```json
{
  "token": "old_jwt_token"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "token": "new_jwt_token"
  }
}
```

### 📁 Projects

#### GET /api/projects
Get all projects for authenticated user.

**Query Parameters:**
- `page` (optional): Page number (default: 1)
- `limit` (optional): Items per page (default: 10)
- `search` (optional): Search term

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "1",
      "name": "My Project",
      "description": "Project description",
      "userId": "1",
      "isPublic": false,
      "files": [...],
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### GET /api/projects/:id
Get specific project by ID.

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "1",
    "name": "My Project",
    "description": "Project description",
    "userId": "1",
    "isPublic": false,
    "files": [
      {
        "id": "file1",
        "name": "index.js",
        "path": "/index.js",
        "content": "console.log('Hello');",
        "language": "javascript",
        "projectId": "1",
        "createdAt": "2024-01-01T00:00:00Z",
        "updatedAt": "2024-01-01T00:00:00Z"
      }
    ],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  }
}
```

#### POST /api/projects
Create new project.

**Request Body:**
```json
{
  "name": "New Project",
  "description": "Optional description",
  "isPublic": false
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "2",
    "name": "New Project",
    "description": "Optional description",
    "userId": "1",
    "isPublic": false,
    "files": [],
    "createdAt": "2024-01-01T00:00:00Z",
    "updatedAt": "2024-01-01T00:00:00Z"
  },
  "message": "Project created successfully"
}
```

#### PUT /api/projects/:id
Update project.

**Request Body:**
```json
{
  "name": "Updated Project Name",
  "description": "Updated description",
  "isPublic": true
}
```

#### DELETE /api/projects/:id
Delete project.

**Response:**
```json
{
  "success": true,
  "message": "Project deleted successfully"
}
```

#### POST /api/projects/:id/duplicate
Duplicate project.

**Request Body:**
```json
{
  "name": "Duplicated Project Name"
}
```

### 📄 Files

#### GET /api/files/project/:projectId
Get all files in a project.

**Response:**
```json
{
  "success": true,
  "data": [
    {
      "id": "file1",
      "name": "index.js",
      "path": "/index.js",
      "content": "console.log('Hello');",
      "language": "javascript",
      "projectId": "1",
      "createdAt": "2024-01-01T00:00:00Z",
      "updatedAt": "2024-01-01T00:00:00Z"
    }
  ]
}
```

#### GET /api/files/:id
Get specific file by ID.

#### POST /api/files
Create new file.

**Request Body:**
```json
{
  "name": "newfile.js",
  "path": "/newfile.js",
  "content": "// New file content",
  "projectId": "1"
}
```

#### PUT /api/files/:id
Update file content.

**Request Body:**
```json
{
  "name": "updated.js",
  "path": "/updated.js",
  "content": "// Updated content"
}
```

#### DELETE /api/files/:id
Delete file.

#### POST /api/files/:id/duplicate
Duplicate file.

#### POST /api/files/:id/rename
Rename file.

**Request Body:**
```json
{
  "name": "renamed.js"
}
```

### 🤖 AI Services

#### POST /api/ai/completion
Get AI code completion.

**Request Body:**
```json
{
  "prompt": "function calculateSum(",
  "language": "javascript",
  "context": "// Previous code context",
  "maxTokens": 150,
  "temperature": 0.3
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "completion": "a, b) {\n  return a + b;\n}",
    "confidence": 0.8,
    "suggestions": []
  }
}
```

#### POST /api/ai/explain
Get code explanation.

**Request Body:**
```json
{
  "code": "function fibonacci(n) { return n <= 1 ? n : fibonacci(n-1) + fibonacci(n-2); }",
  "language": "javascript"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "explanation": "This is a recursive implementation of the Fibonacci sequence..."
  }
}
```

#### POST /api/ai/documentation
Generate documentation.

**Request Body:**
```json
{
  "code": "function add(a, b) { return a + b; }",
  "language": "javascript"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "documentation": "/**\n * Adds two numbers together\n * @param {number} a - First number\n * @param {number} b - Second number\n * @returns {number} Sum of a and b\n */"
  }
}
```

#### POST /api/ai/tests
Generate unit tests.

**Request Body:**
```json
{
  "code": "function add(a, b) { return a + b; }",
  "language": "javascript"
}
```

#### POST /api/ai/debug
Get debugging suggestions.

**Request Body:**
```json
{
  "code": "function divide(a, b) { return a / b; }",
  "language": "javascript",
  "errorMessage": "Division by zero"
}
```

#### POST /api/ai/optimize
Optimize code.

**Request Body:**
```json
{
  "code": "for(let i = 0; i < array.length; i++) { console.log(array[i]); }",
  "language": "javascript"
}
```

#### POST /api/ai/chat
Chat with AI assistant.

**Request Body:**
```json
{
  "message": "How do I implement a binary search?",
  "context": {
    "code": "// Current code context",
    "language": "javascript",
    "projectContext": "Working on algorithms project"
  }
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "reply": "Binary search is an efficient algorithm for finding an item from a sorted list..."
  }
}
```

#### GET /api/ai/models
Get available AI models.

**Response:**
```json
{
  "success": true,
  "data": {
    "models": ["gpt-4-turbo-preview", "gpt-3.5-turbo", "codellama:7b"]
  }
}
```

#### GET /api/ai/usage
Get AI usage statistics.

**Response:**
```json
{
  "success": true,
  "data": {
    "usage": {
      "totalRequests": 150,
      "tokensUsed": 45000,
      "remainingQuota": 55000,
      "resetDate": "2024-02-01T00:00:00Z"
    }
  }
}
```

### ⚡ Code Execution

#### POST /api/code/execute
Execute code in sandbox.

**Request Body:**
```json
{
  "code": "console.log('Hello, World!');",
  "language": "javascript",
  "input": "optional input",
  "timeout": 10000
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "success": true,
    "output": "Hello, World!",
    "error": null,
    "executionTime": 125
  }
}
```

#### GET /api/code/languages
Get supported programming languages.

**Response:**
```json
{
  "success": true,
  "data": {
    "languages": ["javascript", "typescript", "python", "java", "cpp", "go", "rust"]
  }
}
```

#### POST /api/code/validate
Validate code syntax.

**Request Body:**
```json
{
  "code": "function test() { console.log('test'); }",
  "language": "javascript"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "isValid": true,
    "errors": []
  }
}
```

#### GET /api/code/templates/:language
Get code templates for language.

**Response:**
```json
{
  "success": true,
  "data": {
    "templates": [
      {
        "name": "Hello World",
        "code": "console.log('Hello, World!');"
      },
      {
        "name": "Function",
        "code": "function greet(name) {\n  return `Hello, ${name}!`;\n}"
      }
    ]
  }
}
```

### 🤝 Collaboration

#### GET /api/collaboration/projects/:projectId/users
Get active users in project.

**Response:**
```json
{
  "success": true,
  "data": {
    "users": [
      {
        "socketId": "socket123",
        "userId": "user1",
        "userName": "John Doe",
        "cursor": {
          "line": 10,
          "column": 5
        }
      }
    ]
  }
}
```

#### POST /api/collaboration/projects/:projectId/invite
Invite user to collaborate.

**Request Body:**
```json
{
  "email": "collaborator@example.com",
  "permissions": "write"
}
```

#### POST /api/collaboration/invitations/:invitationId/accept
Accept collaboration invitation.

#### POST /api/collaboration/invitations/:invitationId/reject
Reject collaboration invitation.

#### GET /api/collaboration/invitations
Get pending invitations.

#### DELETE /api/collaboration/projects/:projectId/collaborators/:userId
Remove collaborator.

#### PUT /api/collaboration/projects/:projectId/collaborators/:userId/permissions
Update collaborator permissions.

**Request Body:**
```json
{
  "permissions": "admin"
}
```

## 🔌 WebSocket Events

### Connection
```javascript
const socket = io('ws://localhost:8000', {
  auth: {
    token: 'jwt_token_here'
  }
});
```

### Client Events (Emit)

#### join_project
```javascript
socket.emit('join_project', {
  projectId: 'project123'
});
```

#### leave_project
```javascript
socket.emit('leave_project', {
  projectId: 'project123'
});
```

#### file_change
```javascript
socket.emit('file_change', {
  projectId: 'project123',
  fileId: 'file456',
  content: 'updated content',
  changes: { /* change details */ }
});
```

#### cursor_move
```javascript
socket.emit('cursor_move', {
  projectId: 'project123',
  fileId: 'file456',
  line: 10,
  column: 5
});
```

#### user_typing
```javascript
socket.emit('user_typing', {
  projectId: 'project123',
  fileId: 'file456',
  isTyping: true
});
```

### Server Events (Listen)

#### user_joined
```javascript
socket.on('user_joined', (data) => {
  console.log(`${data.userName} joined the project`);
});
```

#### user_left
```javascript
socket.on('user_left', (data) => {
  console.log(`${data.userName} left the project`);
});
```

#### file_changed
```javascript
socket.on('file_changed', (data) => {
  // Update file content in editor
  updateFileContent(data.fileId, data.content);
});
```

#### cursor_moved
```javascript
socket.on('cursor_moved', (data) => {
  // Show other user's cursor position
  showCollaboratorCursor(data.userId, data.line, data.column);
});
```

#### user_typing_changed
```javascript
socket.on('user_typing_changed', (data) => {
  // Show typing indicator
  showTypingIndicator(data.userId, data.isTyping);
});
```

## 📊 Rate Limits

- **General API**: 100 requests per 15 minutes per IP
- **AI Endpoints**: 50 requests per 15 minutes per user
- **Code Execution**: 20 executions per 5 minutes per user
- **File Operations**: 200 requests per 15 minutes per user

## ❌ Error Codes

| Code | Description |
|------|-------------|
| `UNAUTHORIZED` | Authentication required or invalid token |
| `FORBIDDEN` | Insufficient permissions |
| `NOT_FOUND` | Resource not found |
| `VALIDATION_ERROR` | Request validation failed |
| `RATE_LIMIT_EXCEEDED` | Too many requests |
| `AI_SERVICE_ERROR` | AI service unavailable |
| `EXECUTION_ERROR` | Code execution failed |
| `INTERNAL_ERROR` | Server internal error |

## 📝 Example Usage

### JavaScript/TypeScript Client

```javascript
class GaneshXploitAPI {
  constructor(baseURL, token) {
    this.baseURL = baseURL;
    this.token = token;
  }

  async request(endpoint, options = {}) {
    const response = await fetch(`${this.baseURL}${endpoint}`, {
      ...options,
      headers: {
        'Authorization': `Bearer ${this.token}`,
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    return response.json();
  }

  // Projects
  async getProjects(page = 1, limit = 10) {
    return this.request(`/api/projects?page=${page}&limit=${limit}`);
  }

  async createProject(data) {
    return this.request('/api/projects', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  // AI Services
  async getCompletion(data) {
    return this.request('/api/ai/completion', {
      method: 'POST',
      body: JSON.stringify(data)
    });
  }

  async chatWithAI(message, context) {
    return this.request('/api/ai/chat', {
      method: 'POST',
      body: JSON.stringify({ message, context })
    });
  }

  // Code Execution
  async executeCode(code, language) {
    return this.request('/api/code/execute', {
      method: 'POST',
      body: JSON.stringify({ code, language })
    });
  }
}

// Usage
const api = new GaneshXploitAPI('http://localhost:8000', 'your-jwt-token');

// Get projects
const projects = await api.getProjects();

// Get AI completion
const completion = await api.getCompletion({
  prompt: 'function add(',
  language: 'javascript'
});

// Execute code
const result = await api.executeCode('console.log("Hello");', 'javascript');
```

---

*This API documentation is automatically generated and kept up-to-date with the latest backend implementation.*
