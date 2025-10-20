const express = require('express');
const cors = require('cors');
const { createServer } = require('http');
const { Server } = require('socket.io');
const OpenAI = require('openai');
require('dotenv').config();

// Initialize OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

const app = express();
const server = createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:3000",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors({
  origin: "http://localhost:3000",
  credentials: true
}));
app.use(express.json());

// Health check
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    message: 'GaneshXploit AI IDE Backend is running!'
  });
});

// Mock auth endpoint
app.post('/api/auth/github', (req, res) => {
  res.json({
    success: true,
    data: {
      user: {
        id: '1',
        email: 'ganesh@example.com',
        name: 'Ganesh Khetawat',
        avatar: 'https://github.com/gkganesh12.png',
        githubId: 'gkganesh12'
      },
      token: 'mock-jwt-token-for-development'
    }
  });
});

// Mock projects endpoint
app.get('/api/projects', (req, res) => {
  res.json({
    success: true,
    data: [
      {
        id: '1',
        name: 'Welcome Project',
        description: 'Your first AI-powered project',
        userId: '1',
        isPublic: false,
        files: [
          {
            id: 'welcome',
            name: 'welcome.js',
            path: '/welcome.js',
            content: `// Welcome to GaneshXploit AI IDE! 🚀
console.log("Hello, World!");

function greetUser(name) {
  return \`Hello, \${name}! Ready to code with AI?\`;
}

const message = greetUser("Developer");
console.log(message);

// Try these AI features:
// 1. Press Ctrl+Space for AI code completion
// 2. Select code and press Ctrl+K for AI explanation
// 3. Use the AI chat panel for coding questions

// This IDE includes:
// ✅ Monaco Editor (VS Code engine)
// ✅ AI-powered code completion
// ✅ Real-time collaboration
// ✅ Integrated terminal
// ✅ File management
// ✅ Code execution
// ✅ Beautiful UI with dark/light themes

// Start coding and experience the future of development!`,
            language: 'javascript',
            projectId: '1',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
          }
        ],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ]
  });
});

// AI endpoints with fallback
app.post('/api/ai/completion', async (req, res) => {
  try {
    const { prompt, language, context } = req.body;
    
    // Try OpenAI first
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are an expert ${language} developer. Provide concise, accurate code completions. Only return the code completion, no explanations.`
          },
          {
            role: 'user',
            content: `Complete this ${language} code:\n\n${prompt}`
          }
        ],
        max_tokens: 150,
        temperature: 0.3,
      });

      res.json({
        success: true,
        data: {
          completion: completion.choices[0]?.message?.content || '',
          confidence: 0.8,
          suggestions: []
        }
      });
    } catch (openaiError) {
      console.log('OpenAI API unavailable, using mock completion');
      
      // Fallback to mock completion
      let mockCompletion = '';
      if (language === 'javascript' || language === 'typescript') {
        if (prompt.includes('function')) {
          mockCompletion = 'a, b) {\n  return a + b;\n}';
        } else if (prompt.includes('const')) {
          mockCompletion = ' = "Hello, World!";';
        } else {
          mockCompletion = 'console.log("AI completion demo");';
        }
      } else if (language === 'python') {
        mockCompletion = 'print("AI completion demo")';
      } else {
        mockCompletion = '// AI completion demo';
      }

      res.json({
        success: true,
        data: {
          completion: mockCompletion,
          confidence: 0.6,
          suggestions: [],
          note: 'Mock completion - OpenAI API quota exceeded'
        }
      });
    }
  } catch (error) {
    console.error('AI completion error:', error);
    res.status(500).json({
      success: false,
      error: 'AI completion failed'
    });
  }
});

app.post('/api/ai/explain', async (req, res) => {
  try {
    const { code, language } = req.body;
    
    // Try OpenAI first
    try {
      const completion = await openai.chat.completions.create({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: `You are a helpful coding tutor. Explain ${language} code clearly and educationally.`
          },
          {
            role: 'user',
            content: `Please explain this ${language} code:\n\n${code}`
          }
        ],
        max_tokens: 500,
        temperature: 0.3,
      });

      res.json({
        success: true,
        data: {
          explanation: completion.choices[0]?.message?.content || 'Unable to explain code.'
        }
      });
    } catch (openaiError) {
      console.log('OpenAI API unavailable, using mock explanation');
      
      // Fallback to mock explanation
      const mockExplanation = `This ${language} code contains ${code.split('\n').length} lines. It appears to include various programming constructs and logic. 

Note: This is a mock explanation because the OpenAI API quota has been exceeded. In a production environment, this would provide detailed code analysis including:
- Function purposes and parameters
- Variable usage and scope
- Control flow explanation
- Best practices and potential improvements

To get full AI explanations, please add OpenAI API credits to your account.`;

      res.json({
        success: true,
        data: {
          explanation: mockExplanation
        }
      });
    }
  } catch (error) {
    console.error('AI explanation error:', error);
    res.status(500).json({
      success: false,
      error: 'AI explanation failed'
    });
  }
});

app.post('/api/ai/chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    
    let systemPrompt = 'You are a helpful AI coding assistant. Provide clear, accurate, and helpful responses about programming and software development.';
    
    if (context?.language) {
      systemPrompt += ` The user is working with ${context.language}.`;
    }

    const completion = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt
        },
        {
          role: 'user',
          content: message
        }
      ],
      max_tokens: 800,
      temperature: 0.7,
    });

    res.json({
      success: true,
      data: {
        reply: completion.choices[0]?.message?.content || 'I apologize, but I cannot provide a response at the moment.'
      }
    });
  } catch (error) {
    console.error('AI chat error:', error);
    res.status(500).json({
      success: false,
      error: 'AI chat failed'
    });
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('User connected:', socket.id);
  
  socket.on('join_project', (data) => {
    socket.join(data.projectId);
    socket.to(data.projectId).emit('user_joined', {
      userId: socket.id,
      userName: 'Developer',
      timestamp: new Date()
    });
  });
  
  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 8000;

server.listen(PORT, () => {
  console.log(`🚀 GaneshXploit AI IDE Backend running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔌 Socket.IO server ready for connections`);
});
