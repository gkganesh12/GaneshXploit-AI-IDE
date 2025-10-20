# 🤝 Contributing to GaneshXploit AI IDE

Thank you for your interest in contributing to GaneshXploit AI IDE! This document provides guidelines and information for contributors.

## 🌟 Ways to Contribute

- **Bug Reports**: Report issues and bugs
- **Feature Requests**: Suggest new features and improvements
- **Code Contributions**: Submit pull requests with fixes and enhancements
- **Documentation**: Improve documentation and guides
- **Testing**: Help test new features and report feedback
- **UI/UX**: Suggest design improvements and user experience enhancements

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Docker and Docker Compose
- Git
- Basic knowledge of TypeScript, React, and Node.js

### Development Setup

1. **Fork and Clone**
```bash
git clone https://github.com/yourusername/ganeshxploit-ai-ide.git
cd ganeshxploit-ai-ide
```

2. **Install Dependencies**
```bash
npm run install:all
```

3. **Environment Setup**
```bash
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
# Edit the files with your configuration
```

4. **Start Development Environment**
```bash
npm run docker:up  # Start database services
npm run dev        # Start frontend and backend
```

## 📝 Development Guidelines

### Code Style

We use ESLint and Prettier for code formatting. Please ensure your code follows these standards:

```bash
# Run linting
npm run lint

# Format code
npm run format

# Type checking
npm run type-check
```

### Commit Convention

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

feat(ai): add code optimization feature
fix(editor): resolve syntax highlighting issue
docs(api): update authentication documentation
style(ui): improve button hover effects
refactor(backend): optimize database queries
test(frontend): add unit tests for editor component
```

**Types:**
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Branch Naming

```
feature/add-git-integration
fix/editor-cursor-bug
docs/update-setup-guide
refactor/optimize-ai-service
```

## 🏗️ Project Structure

```
ganeshxploit-ai-ide/
├── frontend/           # Next.js React frontend
│   ├── src/
│   │   ├── app/       # Next.js app router
│   │   ├── components/ # React components
│   │   ├── hooks/     # Custom React hooks
│   │   ├── lib/       # Utilities and configurations
│   │   └── stores/    # State management (Zustand)
├── backend/           # Node.js Express backend
│   ├── src/
│   │   ├── routes/    # API routes
│   │   ├── services/  # Business logic
│   │   ├── middleware/ # Express middleware
│   │   └── utils/     # Helper functions
├── shared/            # Shared types and utilities
└── docs/             # Documentation
```

## 🧪 Testing

### Running Tests

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test

# E2E tests
npm run test:e2e
```

### Writing Tests

- **Unit Tests**: Test individual functions and components
- **Integration Tests**: Test API endpoints and database interactions
- **E2E Tests**: Test complete user workflows

Example test structure:
```typescript
// frontend/src/components/__tests__/Button.test.tsx
import { render, screen } from '@testing-library/react';
import { Button } from '../Button';

describe('Button', () => {
  it('renders with correct text', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText('Click me')).toBeInTheDocument();
  });
});
```

## 🐛 Bug Reports

When reporting bugs, please include:

1. **Description**: Clear description of the issue
2. **Steps to Reproduce**: Detailed steps to reproduce the bug
3. **Expected Behavior**: What should happen
4. **Actual Behavior**: What actually happens
5. **Environment**: OS, browser, Node.js version
6. **Screenshots**: If applicable
7. **Console Logs**: Any error messages

### Bug Report Template

```markdown
## Bug Description
Brief description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
What you expected to happen

## Actual Behavior
What actually happened

## Environment
- OS: [e.g., macOS 14.0]
- Browser: [e.g., Chrome 118]
- Node.js: [e.g., 18.17.0]

## Screenshots
If applicable, add screenshots

## Additional Context
Any other context about the problem
```

## 💡 Feature Requests

When suggesting features:

1. **Use Case**: Describe the problem this feature would solve
2. **Proposed Solution**: Your suggested approach
3. **Alternatives**: Other solutions you've considered
4. **Implementation**: Technical considerations (if any)

### Feature Request Template

```markdown
## Feature Description
Brief description of the feature

## Problem Statement
What problem does this solve?

## Proposed Solution
Detailed description of your proposed solution

## Alternative Solutions
Other approaches you've considered

## Additional Context
Any other context, mockups, or examples
```

## 🔄 Pull Request Process

### Before Submitting

1. **Fork the repository** and create your branch from `main`
2. **Make your changes** following the coding guidelines
3. **Add tests** for your changes
4. **Update documentation** if needed
5. **Run tests** and ensure they pass
6. **Run linting** and fix any issues

### Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] Unit tests pass
- [ ] Integration tests pass
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] Tests added/updated
```

### Review Process

1. **Automated Checks**: CI/CD pipeline runs tests and linting
2. **Code Review**: Maintainers review your code
3. **Feedback**: Address any requested changes
4. **Approval**: Once approved, your PR will be merged

## 🏷️ Issue Labels

We use labels to categorize issues:

- `bug`: Something isn't working
- `enhancement`: New feature or request
- `documentation`: Improvements to documentation
- `good first issue`: Good for newcomers
- `help wanted`: Extra attention is needed
- `priority: high`: High priority issue
- `priority: medium`: Medium priority issue
- `priority: low`: Low priority issue
- `area: frontend`: Frontend related
- `area: backend`: Backend related
- `area: ai`: AI/ML related
- `area: ui/ux`: User interface/experience

## 🎯 Development Focus Areas

### High Priority
- AI feature improvements
- Performance optimizations
- Security enhancements
- Bug fixes

### Medium Priority
- New language support
- UI/UX improvements
- Documentation updates
- Testing coverage

### Future Considerations
- Mobile app development
- Advanced debugging tools
- Plugin system
- Advanced collaboration features

## 📚 Resources

### Documentation
- [Setup Guide](SETUP.md)
- [API Documentation](API.md)
- [Features Overview](FEATURES.md)
- [Deployment Guide](DEPLOYMENT.md)

### Technologies Used
- **Frontend**: Next.js, React, TypeScript, Tailwind CSS
- **Backend**: Node.js, Express, Socket.io, PostgreSQL
- **AI**: OpenAI API, Ollama
- **Tools**: Docker, ESLint, Prettier, Jest

### Learning Resources
- [React Documentation](https://react.dev/)
- [Next.js Documentation](https://nextjs.org/docs)
- [Node.js Documentation](https://nodejs.org/docs)
- [TypeScript Documentation](https://www.typescriptlang.org/docs)

## 🤔 Questions and Support

- **GitHub Discussions**: For general questions and discussions
- **GitHub Issues**: For bug reports and feature requests
- **Email**: ganesh@example.com for private inquiries

## 🙏 Recognition

Contributors will be recognized in:
- README.md contributors section
- Release notes for significant contributions
- Special thanks in documentation

## 📄 License

By contributing to GaneshXploit AI IDE, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to GaneshXploit AI IDE! Your help makes this project better for everyone. 🚀
