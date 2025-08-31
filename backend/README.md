# Child Growth Monitor - Backend API

A comprehensive Node.js/Express backend API for the Child Growth Monitor application, providing role-based authentication, program management, child tracking, and nutritional assessment capabilities.

## Features

- **Role-based Authentication**: Support for ADMIN, SPONSOR, PROVIDER, and CHW roles
- **Program Management**: Create and manage nutrition programs
- **Child Tracking**: Register and track children in programs
- **Measurement Recording**: Record height, weight, MUAC measurements
- **WHO Growth Standards**: Calculate Z-scores and nutritional status
- **Admin Dashboard**: Comprehensive administrative interface
- **Security**: JWT authentication, rate limiting, input validation
- **Database**: PostgreSQL with connection pooling

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: Joi
- **Security**: Helmet, CORS, Rate Limiting
- **Language**: TypeScript
- **Testing**: Jest, Supertest

## Prerequisites

- Node.js 18.0.0 or higher
- PostgreSQL 12 or higher
- npm 8.0.0 or higher

## Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd child-growth-monitor/backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp .env.example .env
   ```
   Edit `.env` with your configuration:
   - Database connection details
   - JWT secrets
   - CORS origins
   - Other configuration options

4. **Set up PostgreSQL database**
   ```bash
   # Create database and user
   createdb cgm_db
   createuser cgm_user
   
   # Run the schema
   psql -d cgm_db -f src/database/schema.sql
   ```

5. **Build the application**
   ```bash
   npm run build
   ```

## Development

1. **Start development server**
   ```bash
   npm run dev
   ```
   The server will start on `http://localhost:5000` with hot reloading.

2. **Run tests**
   ```bash
   npm test
   npm run test:watch
   npm run test:coverage
   ```

3. **Linting**
   ```bash
   npm run lint
   npm run lint:fix
   ```

## Production

1. **Build for production**
   ```bash
   npm run build
   ```

2. **Start production server**
   ```bash
   npm start
   ```

## API Documentation

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/refresh` - Refresh JWT token
- `POST /api/auth/logout` - User logout

### User Management
- `GET /api/users` - Get all users (Admin/Provider)
- `GET /api/users/:id` - Get user by ID
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PUT /api/users/:id/password` - Change password

### Program Management
- `GET /api/programs` - Get all programs
- `POST /api/programs` - Create program (Sponsor)
- `GET /api/programs/:id` - Get program by ID
- `PUT /api/programs/:id` - Update program
- `DELETE /api/programs/:id` - Delete program
- `POST /api/programs/:id/providers` - Assign provider

### Children Management
- `GET /api/children` - Get all children
- `POST /api/children` - Register child (Provider)
- `GET /api/children/:id` - Get child by ID
- `PUT /api/children/:id` - Update child
- `DELETE /api/children/:id` - Delete child
- `POST /api/children/:id/chw` - Assign CHW

### Measurements
- `GET /api/measurements` - Get all measurements
- `GET /api/measurements/child/:childId` - Get child measurements
- `POST /api/measurements` - Record measurement (CHW)
- `GET /api/measurements/:id` - Get measurement by ID
- `PUT /api/measurements/:id` - Update measurement
- `DELETE /api/measurements/:id` - Delete measurement

### Admin Dashboard
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/health` - System health
- `GET /api/admin/users` - All users with pagination
- `POST /api/admin/users` - Create user
- `PUT /api/admin/users/:id/role` - Update user role
- `PUT /api/admin/users/:id/deactivate` - Deactivate user

## Database Schema

The application uses PostgreSQL with the following main tables:

- **users**: User accounts with role-based access
- **programs**: Nutrition programs
- **program_providers**: Many-to-many relationship for program assignments
- **children**: Child records linked to programs
- **measurements**: Growth measurements with WHO Z-scores

## Security Features

- JWT-based authentication
- Role-based authorization
- Rate limiting (100 requests/15min, 5 auth requests/15min)
- Input validation with Joi
- SQL injection prevention
- CORS configuration
- Helmet security headers
- Password hashing with bcrypt

## Error Handling

The API uses consistent error responses:

```json
{
  "success": false,
  "error": "Error message",
  "code": "ERROR_CODE",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

## Environment Variables

See `.env.example` for all available configuration options.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Run linting and tests
6. Submit a pull request

## License

MIT License - see LICENSE file for details.