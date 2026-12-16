# ReviewAI
### AI-Powered Code Review and Security Analysis Platform

ReviewAI is a full-stack software project designed to help developers review source code, identify potential problems, and improve software quality and security.

The project aims to make code review more organized and accessible through a centralized dashboard and automated analysis capabilities.

**Project Status:** Under Active Development

---

## 1. Project Overview

Code review is an important part of software development. Developers need to identify bugs, understand code quality, and detect potential security weaknesses before deploying applications.

ReviewAI aims to bring these activities into one platform.

The long-term goal is to provide developers with useful code analysis, understandable findings, and suggested improvements.

## 2. Main Objectives

- Simplify the software code review process.
- Help identify potential programming errors.
- Support security-focused code analysis.
- Organize code review findings.
- Provide a centralized dashboard.
- Improve the overall software development workflow.

## 3. Technologies and Tools

### Frontend
- HTML5
- CSS3
- JavaScript
- React
- Vite

### Backend
- Node.js
- Express.js

### Database
- PostgreSQL

### Authentication and Security
- JSON Web Tokens (JWT)
- bcrypt
- Gitleaks

### Development Tools
- Visual Studio Code
- Git
- GitHub
- Oxlint
- npm

## 4. Current Application Modules

The frontend currently includes the following sections:

- Overview
- Repositories
- Code Reviews
- Findings
- Review History
- Reports
- Settings

The backend development includes:

- Express.js server
- PostgreSQL database connection
- User registration
- User login
- Password hashing
- JWT authentication
- User profile endpoint
- Authentication testing

## 5. Project Structure

```text
ReviewAI/
|
|-- backend/
|   |-- Backend application
|   |-- API and authentication
|   |-- Database integration
|
|-- public/
|   |-- Static assets
|
|-- src/
|   |-- Frontend source code
|   |-- React components
|   |-- Application pages
|
|-- tests/
|   |-- Project tests
|
|-- index.html
|-- package.json
|-- package-lock.json
|-- .gitignore
|-- README.md
```

## 6. Requirements

Before running the project, make sure you have installed:

- Node.js
- npm
- PostgreSQL
- Git
- Visual Studio Code (recommended)

## 7. Installation and Setup

### Step 1: Clone the Repository

```bash
git clone https://github.com/muhammadizharkhan5/ReviewAI.git
```

### Step 2: Open the Project

```bash
cd ReviewAI
```

### Step 3: Install Frontend Dependencies

```bash
npm install
```

### Step 4: Start the Frontend

```bash
npm run dev
```

Vite will display the local development URL in the terminal.

### Step 5: Configure the Backend

Open another terminal:

```bash
cd backend
npm install
```

Check the available backend scripts:

```bash
npm run
```

Use the appropriate development or start script listed in the backend package.json.

### Step 6: Database Configuration

1. Install and start PostgreSQL.
2. Create the required database.
3. Configure the database connection using the backend environment configuration.
4. Keep database credentials inside your local environment file.

Never upload passwords, database credentials, JWT secrets, or API keys to GitHub.

## 8. Development and Security

ReviewAI uses authentication and security practices including:

- Password hashing with bcrypt.
- JWT-based authentication.
- Protected backend routes.
- Environment-based configuration.
- Git version control.
- Gitleaks secret scanning.

## 9. Future Development

The planned development direction includes:

- GitHub repository integration.
- Automated source code analysis.
- Bug and vulnerability detection.
- Security findings and severity classification.
- Suggested code improvements.
- Pull request review workflow.
- Detailed review reports.

These capabilities will be implemented and tested as development progresses.

## 10. Development Approach

ReviewAI is being developed in structured phases:

1. Frontend Development
2. Backend Development
3. Database Integration
4. Git, CI/CD and Cloud Integration

Each phase is developed and tested before moving forward.

## 11. Repository

GitHub:
https://github.com/muhammadizharkhan5/ReviewAI

---

**ReviewAI — Making Code Review More Organized, Accessible, and Security-Focused.**
