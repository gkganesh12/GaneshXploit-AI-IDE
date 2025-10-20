import express from 'express';
import { asyncHandler, CustomError } from '@/middleware/error-handler';
import { AuthenticatedRequest } from '@/middleware/auth';
import { logger } from '@/utils/logger';
import { z } from 'zod';
import type { Project } from '@ganeshxploit/shared';

const router = express.Router();

// Mock projects data - in a real app, this would come from your database
const mockProjects: Project[] = [
  {
    id: '1',
    name: 'My First Project',
    description: 'A sample project to get started',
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
console.log(message);`,
        language: 'javascript',
        projectId: '1',
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    ],
    createdAt: new Date(),
    updatedAt: new Date(),
  }
];

// Validation schemas
const createProjectSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().optional().default(false),
});

const updateProjectSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  isPublic: z.boolean().optional(),
});

/**
 * @route   GET /api/projects
 * @desc    Get all projects for the authenticated user
 * @access  Private
 */
router.get('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { page = 1, limit = 10, search } = req.query;
  
  // In a real app, you'd query the database with pagination and search
  let userProjects = mockProjects.filter(project => project.userId === req.user?.id);
  
  if (search && typeof search === 'string') {
    userProjects = userProjects.filter(project => 
      project.name.toLowerCase().includes(search.toLowerCase()) ||
      project.description?.toLowerCase().includes(search.toLowerCase())
    );
  }

  const startIndex = (Number(page) - 1) * Number(limit);
  const endIndex = startIndex + Number(limit);
  const paginatedProjects = userProjects.slice(startIndex, endIndex);

  logger.info('Projects fetched:', {
    userId: req.user?.id,
    total: userProjects.length,
    page: Number(page),
    limit: Number(limit),
  });

  res.json({
    success: true,
    data: paginatedProjects,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total: userProjects.length,
      totalPages: Math.ceil(userProjects.length / Number(limit)),
    },
  });
}));

/**
 * @route   GET /api/projects/:id
 * @desc    Get a specific project by ID
 * @access  Private
 */
router.get('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  
  const project = mockProjects.find(p => p.id === id);
  
  if (!project) {
    throw new CustomError('Project not found', 404);
  }

  // Check if user has access to this project
  if (project.userId !== req.user?.id && !project.isPublic) {
    throw new CustomError('Access denied', 403);
  }

  logger.info('Project fetched:', {
    userId: req.user?.id,
    projectId: id,
  });

  res.json({
    success: true,
    data: project,
  });
}));

/**
 * @route   POST /api/projects
 * @desc    Create a new project
 * @access  Private
 */
router.post('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = createProjectSchema.parse(req.body);
  
  const newProject: Project = {
    id: Date.now().toString(), // In a real app, use proper ID generation
    name: validatedData.name,
    description: validatedData.description,
    userId: req.user!.id,
    isPublic: validatedData.isPublic,
    files: [],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // In a real app, save to database
  mockProjects.push(newProject);

  logger.info('Project created:', {
    userId: req.user?.id,
    projectId: newProject.id,
    name: newProject.name,
  });

  res.status(201).json({
    success: true,
    data: newProject,
    message: 'Project created successfully',
  });
}));

/**
 * @route   PUT /api/projects/:id
 * @desc    Update a project
 * @access  Private
 */
router.put('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const validatedData = updateProjectSchema.parse(req.body);
  
  const projectIndex = mockProjects.findIndex(p => p.id === id);
  
  if (projectIndex === -1) {
    throw new CustomError('Project not found', 404);
  }

  const project = mockProjects[projectIndex];
  
  // Check if user owns this project
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  // Update project
  const updatedProject = {
    ...project,
    ...validatedData,
    updatedAt: new Date(),
  };

  mockProjects[projectIndex] = updatedProject;

  logger.info('Project updated:', {
    userId: req.user?.id,
    projectId: id,
    changes: Object.keys(validatedData),
  });

  res.json({
    success: true,
    data: updatedProject,
    message: 'Project updated successfully',
  });
}));

/**
 * @route   DELETE /api/projects/:id
 * @desc    Delete a project
 * @access  Private
 */
router.delete('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  
  const projectIndex = mockProjects.findIndex(p => p.id === id);
  
  if (projectIndex === -1) {
    throw new CustomError('Project not found', 404);
  }

  const project = mockProjects[projectIndex];
  
  // Check if user owns this project
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  // Delete project
  mockProjects.splice(projectIndex, 1);

  logger.info('Project deleted:', {
    userId: req.user?.id,
    projectId: id,
  });

  res.json({
    success: true,
    message: 'Project deleted successfully',
  });
}));

/**
 * @route   POST /api/projects/:id/duplicate
 * @desc    Duplicate a project
 * @access  Private
 */
router.post('/:id/duplicate', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { name } = req.body;
  
  const originalProject = mockProjects.find(p => p.id === id);
  
  if (!originalProject) {
    throw new CustomError('Project not found', 404);
  }

  // Check if user has access to this project
  if (originalProject.userId !== req.user?.id && !originalProject.isPublic) {
    throw new CustomError('Access denied', 403);
  }

  const duplicatedProject: Project = {
    ...originalProject,
    id: Date.now().toString(),
    name: name || `${originalProject.name} (Copy)`,
    userId: req.user!.id,
    isPublic: false, // Duplicated projects are private by default
    files: originalProject.files.map(file => ({
      ...file,
      id: `${file.id}_copy_${Date.now()}`,
      projectId: Date.now().toString(),
    })),
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  mockProjects.push(duplicatedProject);

  logger.info('Project duplicated:', {
    userId: req.user?.id,
    originalProjectId: id,
    newProjectId: duplicatedProject.id,
  });

  res.status(201).json({
    success: true,
    data: duplicatedProject,
    message: 'Project duplicated successfully',
  });
}));

export default router;
