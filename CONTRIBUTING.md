# Contributing to Trajecta

Thank you for your interest in contributing to Trajecta! This document provides guidelines and information for contributors.

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo CLI
- Git

### Development Setup
1. Fork the repository
2. Clone your fork: `git clone https://github.com/YOUR_USERNAME/Trajecta.git`
3. Install dependencies: `npm install`
4. Copy environment variables: `cp .env.example .env`
5. Configure your API keys in `.env`
6. Start development server: `npm start`

## 📋 Development Guidelines

### Code Style
- Use TypeScript for all new code
- Follow the existing code style and formatting
- Use meaningful variable and function names
- Add comments for complex logic
- Keep functions small and focused

### Commit Messages
Use conventional commit format:
```
type(scope): description

feat(auth): add Google OAuth integration
fix(camera): resolve photo capture issue
docs(readme): update installation instructions
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation changes
- `style`: Code style changes
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### Branch Naming
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring

## 🧪 Testing

### Running Tests
```bash
npm test                 # Run unit tests
npm run test:integration # Run integration tests
npm run test:e2e        # Run end-to-end tests
```

### Writing Tests
- Write tests for new features
- Update tests when modifying existing code
- Ensure all tests pass before submitting PR
- Aim for good test coverage

## 📝 Pull Request Process

1. **Create a feature branch** from `main`
2. **Make your changes** following the guidelines
3. **Test thoroughly** on multiple devices/platforms
4. **Update documentation** if needed
5. **Submit a pull request** with:
   - Clear title and description
   - Screenshots/videos for UI changes
   - List of changes made
   - Testing instructions

### PR Requirements
- [ ] Code follows project style guidelines
- [ ] All tests pass
- [ ] Documentation updated (if applicable)
- [ ] Screenshots provided (for UI changes)
- [ ] No breaking changes (or clearly documented)

## 🐛 Bug Reports

When reporting bugs, please include:
- **Device/Platform**: iOS/Android/Web
- **Expo/React Native version**
- **Steps to reproduce**
- **Expected behavior**
- **Actual behavior**
- **Screenshots/videos** (if applicable)
- **Error messages/logs**

## 💡 Feature Requests

For feature requests, please provide:
- **Clear description** of the feature
- **Use case** and motivation
- **Proposed implementation** (if you have ideas)
- **Mockups/wireframes** (if applicable)

## 📚 Areas for Contribution

### High Priority
- 🔐 Authentication improvements
- 🗺️ Maps and navigation features
- 🤖 AI trip planning enhancements
- 📱 UI/UX improvements
- 🧪 Test coverage

### Medium Priority
- 📸 Camera and media features
- 🌐 Internationalization (i18n)
- ♿ Accessibility improvements
- 🚀 Performance optimizations
- 📖 Documentation

### Good First Issues
- 🐛 Bug fixes
- 📝 Documentation updates
- 🎨 UI polish
- 🧹 Code cleanup
- ✅ Adding tests

## 🏗️ Architecture Overview

### Project Structure
```
app/          # Expo Router screens
components/   # Reusable UI components
lib/          # Core libraries and services
providers/    # React Context providers
backend/      # tRPC API routes
assets/       # Static assets
utils/        # Utility functions
```

### Key Technologies
- **React Native + Expo** - Mobile framework
- **TypeScript** - Type safety
- **Supabase** - Backend and database
- **tRPC** - Type-safe APIs
- **React Query** - Server state management
- **Google APIs** - Maps, AI, Authentication

## 🔧 Development Tips

### Debugging
- Use Expo DevTools for debugging
- Check Metro bundler logs for errors
- Use React Native Debugger for advanced debugging
- Test on both iOS and Android

### Performance
- Use React.memo for expensive components
- Optimize images and assets
- Use lazy loading for screens
- Profile with Flipper or React DevTools

### Testing on Devices
- Use Expo Go for quick testing
- Create development builds for native features
- Test on different screen sizes and OS versions

## 📞 Getting Help

- 💬 [Discord Community](https://chat.expo.dev)
- 📖 [Expo Documentation](https://docs.expo.dev/)
- 🐛 [GitHub Issues](https://github.com/Mastan226ie/Trajecta/issues)
- 📧 Email: [your-email@example.com]

## 📄 License

By contributing to Trajecta, you agree that your contributions will be licensed under the ISC License.

---

Thank you for contributing to Trajecta! 🌍✈️