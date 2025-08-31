# Child Growth Monitor (CGM)

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Node.js](https://img.shields.io/badge/Node.js-18+-green.svg)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-18+-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5+-blue.svg)](https://www.typescriptlang.org/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-blue.svg)](https://www.postgresql.org/)

A comprehensive WHO-standard growth monitoring system for tracking child nutrition and development in community health programs.

## 🌟 Features

### 📊 **Growth Monitoring**
- WHO Z-score calculations for weight-for-age, height-for-age, and weight-for-height
- Interactive growth charts with trend analysis
- Nutritional status assessment (Normal, Moderate Malnutrition, Severe Malnutrition)
- Historical measurement tracking

### 👥 **Multi-Role System**
- **Admin**: System administration, user management, global oversight
- **Sponsors**: Program creation, funding oversight, impact reporting
- **Healthcare Providers**: Clinical assessments, medical referrals
- **Community Health Workers (CHW)**: Field measurements, data collection

### 🏥 **Program Management**
- Multi-program support with sponsor assignments
- Provider-to-program allocation
- Geographic and demographic targeting
- Program performance analytics

### 📱 **Modern Interface**
- Responsive web application
- Real-time data synchronization
- Offline-capable measurements
- Mobile-optimized design

### 🔒 **Security & Compliance**
- JWT-based authentication
- Role-based access control
- Data encryption
- HIPAA-compliant data handling

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL 15+
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/satishskid/skidscgm.git
   cd skidscgm
   ```

2. **Backend Setup**
   ```bash
   cd backend
   npm install
   
   # Copy environment file
   cp .env.example .env
   
   # Edit .env with your database credentials
   nano .env
   ```

3. **Database Setup**
   ```bash
   # Create database
   createdb child_growth_monitor
   
   # Run schema
   psql -d child_growth_monitor -f src/database/schema.sql
   
   # Load demo data
   psql -d child_growth_monitor -f demo_data.sql
   ```

4. **Frontend Setup**
   ```bash
   cd ../
   npm install
   ```

5. **Start Development Servers**
   ```bash
   # Terminal 1: Backend (Port 3001)
   cd backend
   npm run dev
   
   # Terminal 2: Frontend (Port 5173)
   cd ../
   npm run dev
   ```

6. **Access the Application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:3001

## 🔑 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@cgm.com | admin123 |
| CHW | chw1@community.ke | Demo123! |
| Provider | provider1@healthcenter.ke | Demo123! |
| Sponsor | sponsor1@unicef.org | Demo123! |

## 📖 User Workflows

### Admin Workflow
1. **System Setup**: Configure programs, create user accounts
2. **User Management**: Assign roles, manage permissions
3. **Data Oversight**: Monitor system-wide metrics
4. **Quality Assurance**: Review data integrity

### Sponsor Workflow
1. **Program Creation**: Define nutrition programs
2. **Provider Assignment**: Allocate healthcare providers
3. **Impact Monitoring**: Track program effectiveness
4. **Reporting**: Generate impact assessments

### Provider Workflow
1. **Child Registration**: Enroll children in programs
2. **CHW Assignment**: Assign community health workers
3. **Clinical Review**: Assess measurement data
4. **Medical Referrals**: Coordinate care for at-risk children

### CHW Workflow
1. **Field Measurements**: Record height, weight, MUAC
2. **Data Entry**: Input measurements with timestamps
3. **Status Monitoring**: Track nutritional status changes
4. **Community Outreach**: Educate families on nutrition

## 🏗️ Architecture

### Backend (Node.js + TypeScript)
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with connection pooling
- **Authentication**: JWT with role-based access
- **API**: RESTful endpoints with OpenAPI documentation
- **Security**: Rate limiting, input validation, CORS

### Frontend (React + TypeScript)
- **Framework**: React 18 with TypeScript
- **Styling**: Tailwind CSS
- **State Management**: Context API
- **Charts**: Chart.js for growth visualizations
- **Routing**: React Router with protected routes

### Database Schema
- **users**: User accounts with role-based access
- **programs**: Nutrition monitoring programs
- **children**: Child records with demographic data
- **measurements**: Growth measurements with WHO Z-scores
- **program_providers**: Many-to-many program assignments

## 📊 API Endpoints

### Authentication
- `POST /api/auth/login` - User authentication
- `POST /api/auth/logout` - Session termination
- `GET /api/auth/profile` - Current user profile

### User Management
- `GET /api/users` - List users (Admin/Provider)
- `POST /api/users` - Create user (Admin)
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user

### Program Management
- `GET /api/programs` - List programs
- `POST /api/programs` - Create program (Sponsor)
- `PUT /api/programs/:id` - Update program
- `POST /api/programs/:id/providers` - Assign provider

### Child Management
- `GET /api/children` - List children
- `POST /api/children` - Register child (Provider)
- `PUT /api/children/:id` - Update child record
- `POST /api/children/:id/chw` - Assign CHW

### Measurements
- `GET /api/measurements` - List measurements
- `POST /api/measurements` - Record measurement (CHW)
- `GET /api/measurements/child/:id` - Child's measurement history
- `PUT /api/measurements/:id` - Update measurement

### Admin Dashboard
- `GET /api/admin/dashboard` - System statistics
- `GET /api/admin/health` - System health check
- `GET /api/admin/users` - User management with pagination

## 🧪 Testing

### Backend Testing
```bash
cd backend
npm test                # Run all tests
npm run test:watch      # Watch mode
npm run test:coverage   # Coverage report
```

### Frontend Testing
```bash
npm test                # Run React tests
npm run test:coverage   # Coverage report
```

## 🚀 Production Deployment

### Environment Variables
```bash
# Backend (.env)
NODE_ENV=production
PORT=3001
DB_HOST=your-db-host
DB_PORT=5432
DB_NAME=child_growth_monitor
DB_USER=your-db-user
DB_PASSWORD=your-db-password
JWT_SECRET=your-jwt-secret
JWT_EXPIRES_IN=7d
CORS_ORIGIN=https://your-frontend-domain.com
```

### Build Commands
```bash
# Backend
cd backend
npm run build
npm start

# Frontend
npm run build
# Serve dist/ folder with your web server
```

### Docker Deployment
```bash
# Build and run with Docker Compose
docker-compose up -d
```

## 📈 Monitoring & Analytics

- **System Health**: Real-time server monitoring
- **User Analytics**: Login patterns, role distribution
- **Program Metrics**: Enrollment rates, measurement frequency
- **Growth Trends**: Population-level nutrition indicators
- **Data Quality**: Measurement accuracy, completeness

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

### Development Guidelines
- Follow TypeScript best practices
- Write comprehensive tests
- Use conventional commit messages
- Update documentation for new features

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

- **Documentation**: Check the `/docs` folder for detailed guides
- **Issues**: Report bugs via GitHub Issues
- **Discussions**: Join community discussions
- **Email**: Contact the development team

## 🙏 Acknowledgments

- **WHO Growth Standards**: World Health Organization growth reference data
- **Community Health Workers**: Frontline healthcare heroes
- **Open Source Community**: Contributors and maintainers
- **Healthcare Organizations**: Partners in child nutrition

---

**Built with ❤️ for global child health and nutrition monitoring**

*"Every child deserves the opportunity to grow and thrive."*
