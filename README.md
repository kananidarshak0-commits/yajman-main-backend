# Production-Ready Express API

A scalable, maintainable, and production-ready Node.js Express API following industry-standard folder structure.

## Features
- Layered Architecture (Routes, Controllers, Services, Models)
- Authentication with JWT
- Request Validation with Zod
- Error Handling Middleware
- Environment Configuration
- Security Headers with Helmet
- HTTP Request Logging with Morgan
- MongoDB Integration with Mongoose

## Getting Started

### Prerequisites
- Node.js (>= 18.x)
- MongoDB

### Installation
1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file based on the provided structure.
4. Start the development server:
   ```bash
   npm run dev
   ```

## Folder Structure
```
src/
├── app.js                 # Express app configuration
├── server.js              # Application entry point
├── config/                # Configuration files
├── routes/                # API routes
├── controllers/           # Request & response handling
├── services/              # Business logic
├── models/                # Database models
├── middlewares/           # Custom middlewares
├── validations/           # Request validation schemas
├── utils/                 # Utility/helper functions
├── constants/             # Application constants
├── docs/                  # API documentation
└── tests/                 # Unit & integration tests
```
