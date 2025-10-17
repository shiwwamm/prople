# Prople - People & Programs Management System

A full-stack web application for managing people and programs within an organization, featuring role-based access control and comprehensive program management capabilities.

## Overview

Prople is built with modern technologies and provides a secure, scalable solution for organizations to manage their people and programs. The system supports three user roles with different permission levels and includes features like coach assignment, self-enrollment, and comprehensive reporting.

## Technology Stack

### Backend
- **.NET 8** - Web API with minimal APIs
- **Entity Framework Core** - ORM with PostgreSQL
- **JWT Authentication** - Secure token-based authentication
- **Serilog** - Structured logging
- **PostgreSQL** - Database

### Frontend
- **Angular 18** - Modern web framework with standalone components
- **TypeScript** - Type-safe development
- **RxJS** - Reactive programming
- **SCSS** - Enhanced styling
- **Nx** - Monorepo tooling

## Features

### User Management
- User registration and authentication
- Role-based access control (Admin, Coach, Member)
- Password management
- Profile management

### Program Management
- Create, edit, and delete programs
- Coach assignment to programs
- Program status tracking (Upcoming, Active, Completed)
- Member self-enrollment

### Access Control
- **Admin**: Full system access, user management, program management
- **Coach**: View and manage assigned programs, participant management
- **Member**: View programs, self-enroll/unenroll, read-only people directory

## Prerequisites

Before running the application, ensure you have the following installed:

- **.NET 8 SDK** - [Download here](https://dotnet.microsoft.com/download/dotnet/8.0)
- **Node.js 18+** - [Download here](https://nodejs.org/)
- **PostgreSQL 12+** - [Download here](https://www.postgresql.org/download/)
- **Git** - [Download here](https://git-scm.com/)

## Getting Started

### 1. Clone the Repository

```bash
git clone <repository-url>
cd prople
```

### 2. Database Setup

1. **Install PostgreSQL** and ensure it's running
2. **Create a database** named `prople_v3`
3. **Update connection string** in `Prople.Api/appsettings.json`:

```json
{
  "ConnectionStrings": {
    "DefaultConnection": "Host=localhost;Database=prople_v3;Username=your_username;Password=your_password"
  }
}
```

### 3. Backend Setup

```bash
# Navigate to API directory
cd Prople.Api

# Restore packages
dotnet restore

# Install Entity Framework tools (if not already installed)
dotnet tool install --global dotnet-ef

# Apply database migrations
dotnet ef database update

# Run the API
dotnet run
```

The API will be available at `http://localhost:5128`

### 4. Frontend Setup

```bash
# Navigate to frontend directory
cd prople-frontend

# Install dependencies
npm install

# Start the development server
npx nx serve prople-frontend
```

The frontend will be available at `http://localhost:4200`

## Demo Accounts

The system comes with pre-configured demo accounts:

| Role | Email | Password | Capabilities |
|------|-------|----------|-------------|
| **Admin** | admin@prople.com | admin123 | Full system access |
| **Coach** | coach@prople.com | coach123 | Program coaching |
| **Member** | member@prople.com | newpass123 | Program participation |

## API Documentation

Once the backend is running, you can access the Swagger documentation at:
`http://localhost:5128/swagger`

## Database Management

The project includes a database management script for common operations:

```bash
# Navigate to API directory
cd Prople.Api

# Make script executable (macOS/Linux)
chmod +x Scripts/migrate-database.sh

# Available commands
./Scripts/migrate-database.sh migrate    # Apply migrations
./Scripts/migrate-database.sh status     # Show migration status
./Scripts/migrate-database.sh create <Name>  # Create new migration
./Scripts/migrate-database.sh reset      # Reset database (WARNING: destroys data)
```

## Development

### Backend Development

```bash
cd Prople.Api

# Run in development mode
dotnet run

# Run with hot reload
dotnet watch run

# Create new migration
dotnet ef migrations add <MigrationName>

# Update database
dotnet ef database update
```

### Frontend Development

```bash
cd prople-frontend

# Start development server
npx nx serve prople-frontend

# Build for production
npx nx build prople-frontend

# Run tests
npx nx test prople-frontend

# Run linting
npx nx lint prople-frontend
```

## Project Structure

```
prople/
├── Prople.Api/                 # Backend API
│   ├── Controllers/            # API controllers
│   ├── Models/                 # Data models and DTOs
│   ├── Services/               # Business logic services
│   ├── Migrations/             # Database migrations
│   └── Scripts/                # Database management scripts
├── prople-frontend/            # Frontend application
│   └── src/app/
│       ├── components/         # UI components
│       ├── services/           # HTTP and business services
│       ├── models/             # TypeScript interfaces
│       ├── guards/             # Route protection
│       └── interceptors/       # HTTP interceptors
└── README.md
```

## Key Features Walkthrough

### For Admins
1. **Dashboard**: View system statistics and quick actions
2. **People Management**: Create, edit, delete users and manage roles
3. **Program Management**: Full CRUD operations on programs
4. **Coach Assignment**: Assign coaches to programs
5. **User Role Management**: Promote users to Coach or Admin roles

### For Coaches
1. **Program View**: See programs they coach or participate in
2. **Participant Management**: Add/remove people from their programs
3. **Dashboard**: View relevant statistics

### For Members
1. **Program Discovery**: Browse all available programs
2. **Self-Enrollment**: Join or leave programs independently
3. **People Directory**: View all people in the organization
4. **Profile Management**: Update personal information

## Troubleshooting

### Common Issues

1. **Database Connection Issues**
   - Verify PostgreSQL is running
   - Check connection string in appsettings.json
   - Ensure database exists

2. **Migration Issues**
   - Run `dotnet ef database drop` to reset (WARNING: destroys data)
   - Run `dotnet ef database update` to reapply migrations

3. **Frontend Build Issues**
   - Delete `node_modules` and run `npm install`
   - Clear Nx cache: `npx nx reset`

4. **CORS Issues**
   - Ensure frontend is running on `http://localhost:4200`
   - Check CORS configuration in `Program.cs`

## License

This project is licensed under the MIT License.
