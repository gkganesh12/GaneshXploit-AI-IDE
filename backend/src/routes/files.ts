import express from 'express';
import { asyncHandler, CustomError } from '@/middleware/error-handler';
import { AuthenticatedRequest } from '@/middleware/auth';
import { logger } from '@/utils/logger';
import { z } from 'zod';
import { getLanguageFromExtension } from '@ganeshxploit/shared';
import type { ProjectFile } from '@ganeshxploit/shared';

const router = express.Router();

// Mock projects data - in a real app, this would come from your database
const mockProjects: any[] = [];

// Validation schemas
const createFileSchema = z.object({
  name: z.string().min(1).max(255),
  path: z.string().min(1).max(1000),
  content: z.string().max(1000000).optional().default(''),
  projectId: z.string().min(1),
});

const updateFileSchema = z.object({
  name: z.string().min(1).max(255).optional(),
  path: z.string().min(1).max(1000).optional(),
  content: z.string().max(1000000).optional(),
});

/**
 * @route   GET /api/files/project/:projectId
 * @desc    Get all files in a project
 * @access  Private
 */
router.get('/project/:projectId', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { projectId } = req.params;
  
  // Find the project and check access
  const project = mockProjects.find(p => p.id === projectId);
  
  if (!project) {
    throw new CustomError('Project not found', 404);
  }

  if (project.userId !== req.user?.id && !project.isPublic) {
    throw new CustomError('Access denied', 403);
  }

  logger.info('Files fetched for project:', {
    userId: req.user?.id,
    projectId,
    fileCount: project.files.length,
  });

  res.json({
    success: true,
    data: project.files,
  });
}));

/**
 * @route   GET /api/files/:id
 * @desc    Get a specific file by ID
 * @access  Private
 */
router.get('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  
  // Find file across all projects
  let file: ProjectFile | undefined;
  let project: any;
  
  for (const proj of mockProjects) {
    const foundFile = proj.files.find(f => f.id === id);
    if (foundFile) {
      file = foundFile;
      project = proj;
      break;
    }
  }
  
  if (!file || !project) {
    throw new CustomError('File not found', 404);
  }

  // Check access
  if (project.userId !== req.user?.id && !project.isPublic) {
    throw new CustomError('Access denied', 403);
  }

  logger.info('File fetched:', {
    userId: req.user?.id,
    fileId: id,
    projectId: project.id,
  });

  res.json({
    success: true,
    data: file,
  });
}));

/**
 * @route   POST /api/files
 * @desc    Create a new file
 * @access  Private
 */
router.post('/', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const validatedData = createFileSchema.parse(req.body);
  
  // Find the project
  const project = mockProjects.find(p => p.id === validatedData.projectId);
  
  if (!project) {
    throw new CustomError('Project not found', 404);
  }

  // Check if user owns the project
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  // Check if file already exists
  const existingFile = project.files.find(f => f.path === validatedData.path);
  if (existingFile) {
    throw new CustomError('File already exists at this path', 409);
  }

  const newFile: ProjectFile = {
    id: Date.now().toString(),
    name: validatedData.name,
    path: validatedData.path,
    content: validatedData.content,
    language: getLanguageFromExtension(validatedData.name),
    projectId: validatedData.projectId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Add file to project
  project.files.push(newFile);
  project.updatedAt = new Date();

  logger.info('File created:', {
    userId: req.user?.id,
    fileId: newFile.id,
    projectId: validatedData.projectId,
    fileName: newFile.name,
  });

  res.status(201).json({
    success: true,
    data: newFile,
    message: 'File created successfully',
  });
}));

/**
 * @route   PUT /api/files/:id
 * @desc    Update a file
 * @access  Private
 */
router.put('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const validatedData = updateFileSchema.parse(req.body);
  
  // Find file and project
  let file: ProjectFile | undefined;
  let project: any;
  let fileIndex: number = -1;
  
  for (const proj of mockProjects) {
    const foundIndex = proj.files.findIndex(f => f.id === id);
    if (foundIndex !== -1) {
      file = proj.files[foundIndex];
      project = proj;
      fileIndex = foundIndex;
      break;
    }
  }
  
  if (!file || !project || fileIndex === -1) {
    throw new CustomError('File not found', 404);
  }

  // Check access
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  // Update file
  const updatedFile = {
    ...file,
    ...validatedData,
    language: validatedData.name ? getLanguageFromExtension(validatedData.name) : file.language,
    updatedAt: new Date(),
  };

  project.files[fileIndex] = updatedFile;
  project.updatedAt = new Date();

  logger.info('File updated:', {
    userId: req.user?.id,
    fileId: id,
    projectId: project.id,
    changes: Object.keys(validatedData),
  });

  res.json({
    success: true,
    data: updatedFile,
    message: 'File updated successfully',
  });
}));

/**
 * @route   DELETE /api/files/:id
 * @desc    Delete a file
 * @access  Private
 */
router.delete('/:id', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  
  // Find file and project
  let project: any;
  let fileIndex: number = -1;
  
  for (const proj of mockProjects) {
    const foundIndex = proj.files.findIndex(f => f.id === id);
    if (foundIndex !== -1) {
      project = proj;
      fileIndex = foundIndex;
      break;
    }
  }
  
  if (!project || fileIndex === -1) {
    throw new CustomError('File not found', 404);
  }

  // Check access
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  // Delete file
  const deletedFile = project.files.splice(fileIndex, 1)[0];
  project.updatedAt = new Date();

  logger.info('File deleted:', {
    userId: req.user?.id,
    fileId: id,
    projectId: project.id,
    fileName: deletedFile.name,
  });

  res.json({
    success: true,
    message: 'File deleted successfully',
  });
}));

/**
 * @route   POST /api/files/:id/duplicate
 * @desc    Duplicate a file
 * @access  Private
 */
router.post('/:id/duplicate', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { name, path } = req.body;
  
  // Find original file and project
  let originalFile: ProjectFile | undefined;
  let project: any;
  
  for (const proj of mockProjects) {
    const foundFile = proj.files.find(f => f.id === id);
    if (foundFile) {
      originalFile = foundFile;
      project = proj;
      break;
    }
  }
  
  if (!originalFile || !project) {
    throw new CustomError('File not found', 404);
  }

  // Check access
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  const duplicatedFile: ProjectFile = {
    ...originalFile,
    id: Date.now().toString(),
    name: name || `${originalFile.name.split('.')[0]}_copy.${originalFile.name.split('.').pop()}`,
    path: path || `${originalFile.path}_copy`,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // Update language if name changed
  if (name) {
    duplicatedFile.language = getLanguageFromExtension(name);
  }

  project.files.push(duplicatedFile);
  project.updatedAt = new Date();

  logger.info('File duplicated:', {
    userId: req.user?.id,
    originalFileId: id,
    newFileId: duplicatedFile.id,
    projectId: project.id,
  });

  res.status(201).json({
    success: true,
    data: duplicatedFile,
    message: 'File duplicated successfully',
  });
}));

/**
 * @route   POST /api/files/:id/rename
 * @desc    Rename a file
 * @access  Private
 */
router.post('/:id/rename', asyncHandler(async (req: AuthenticatedRequest, res) => {
  const { id } = req.params;
  const { name } = req.body;
  
  if (!name || typeof name !== 'string') {
    throw new CustomError('New name is required', 400);
  }

  // Find file and project
  let file: ProjectFile | undefined;
  let project: any;
  let fileIndex: number = -1;
  
  for (const proj of mockProjects) {
    const foundIndex = proj.files.findIndex(f => f.id === id);
    if (foundIndex !== -1) {
      file = proj.files[foundIndex];
      project = proj;
      fileIndex = foundIndex;
      break;
    }
  }
  
  if (!file || !project || fileIndex === -1) {
    throw new CustomError('File not found', 404);
  }

  // Check access
  if (project.userId !== req.user?.id) {
    throw new CustomError('Access denied', 403);
  }

  // Update file name and path
  const oldPath = file.path;
  const newPath = oldPath.replace(file.name, name);

  const updatedFile = {
    ...file,
    name,
    path: newPath,
    language: getLanguageFromExtension(name),
    updatedAt: new Date(),
  };

  project.files[fileIndex] = updatedFile;
  project.updatedAt = new Date();

  logger.info('File renamed:', {
    userId: req.user?.id,
    fileId: id,
    projectId: project.id,
    oldName: file.name,
    newName: name,
  });

  res.json({
    success: true,
    data: updatedFile,
    message: 'File renamed successfully',
  });
}));

export default router;
