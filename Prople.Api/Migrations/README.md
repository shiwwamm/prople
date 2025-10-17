# Database Migrations

This folder contains Entity Framework Core migrations for the Prople API database.

## Migration Files

### Current Migrations

1. **20251017070819_InitialCreate.cs**
   - Creates the initial database schema
   - Tables: People, Programs, PersonProgramEntity (junction table)
   - Indexes: Email uniqueness, foreign key indexes
   - Relationships: Coach-Program (one-to-many), Person-Program (many-to-many)

2. **20251017070945_SeedDemoData.cs**
   - Seeds the database with demo data
   - Demo users: Admin, Coach, Member
   - Demo programs: Leadership, Training, Skills Workshop, Team Building

## Database Schema

### People Table
- `Id` (Guid, Primary Key)
- `FirstName` (string, max 100 chars, required)
- `LastName` (string, max 100 chars, required)
- `Email` (string, max 255 chars, required, unique)
- `PasswordHash` (string, max 500 chars, required)
- `Role` (int, enum: Admin=0, Member=1, Coach=2)
- `CreatedAt` (DateTime, required)

### Programs Table
- `Id` (Guid, Primary Key)
- `Name` (string, max 200 chars, required)
- `Description` (string, max 1000 chars)
- `StartDate` (DateTime, required)
- `EndDate` (DateTime, nullable)
- `CoachId` (Guid, nullable, FK to People)

### PersonProgramEntity Table (Junction)
- `PeopleId` (Guid, FK to People)
- `ProgramsId` (Guid, FK to Programs)
- Composite Primary Key: (PeopleId, ProgramsId)

## Relationships

1. **Person ↔ Programs** (Many-to-Many)
   - A person can be enrolled in multiple programs
   - A program can have multiple participants
   - Junction table: PersonProgramEntity

2. **Coach → Programs** (One-to-Many)
   - A coach can teach multiple programs
   - A program can have at most one coach
   - Foreign key: Programs.CoachId → People.Id
   - Delete behavior: SET NULL (if coach is deleted, program coach becomes null)

## Demo Data

### Demo Users
- **Admin**: admin@prople.com / admin123
- **Coach**: coach@prople.com / coach123  
- **Member**: member@prople.com / newpass123

### Demo Programs
- **Future Leadership Program**: Coached by Coach User
- **Past Training Program**: No coach assigned
- **Current Skills Workshop**: No coach assigned
- **Team Building Program**: No coach assigned

## Migration Commands

### Using Entity Framework CLI

```bash
# Apply all pending migrations
dotnet ef database update

# Create a new migration
dotnet ef migrations add <MigrationName>

# Rollback to a specific migration
dotnet ef database update <MigrationName>

# Remove the last migration (if not applied)
dotnet ef migrations remove

# Show migration history
dotnet ef migrations list

# Generate SQL script for migrations
dotnet ef migrations script

# Drop database
dotnet ef database drop
```

### Using the Migration Script

```bash
# Apply migrations
./Scripts/migrate-database.sh migrate

# Show migration status
./Scripts/migrate-database.sh status

# Create new migration
./Scripts/migrate-database.sh create <MigrationName>

# Reset database (WARNING: destroys data)
./Scripts/migrate-database.sh reset

# Show help
./Scripts/migrate-database.sh help
```

## Development Workflow

1. **Making Model Changes**:
   - Modify entity classes in `Models/` folder
   - Create migration: `dotnet ef migrations add <DescriptiveName>`
   - Review generated migration code
   - Apply migration: `dotnet ef database update`

2. **Production Deployment**:
   - Migrations are automatically applied on application startup
   - Use `context.Database.Migrate()` in Program.cs
   - Always backup database before applying migrations in production

3. **Rollback Strategy**:
   - Create down migrations for critical changes
   - Test rollback procedures in staging environment
   - Keep database backups before major migrations

## Best Practices

1. **Migration Naming**: Use descriptive names (e.g., `AddUserProfileTable`, `UpdateEmailConstraints`)
2. **Data Migrations**: Separate schema and data changes when possible
3. **Testing**: Test migrations on copy of production data
4. **Backup**: Always backup before applying migrations in production
5. **Review**: Review generated migration code before applying
6. **Rollback Plan**: Have a rollback strategy for each migration

## Troubleshooting

### Common Issues

1. **Migration Conflicts**: 
   - Resolve by creating merge migration
   - Use `dotnet ef migrations add MergeMigration`

2. **Schema Mismatch**:
   - Check model snapshot vs actual database
   - May need to reset and recreate migrations

3. **Data Loss Warnings**:
   - Review migration carefully
   - Consider data preservation strategies

### Recovery

If migrations get corrupted:
1. Backup current database
2. Drop database: `dotnet ef database drop`
3. Remove all migration files
4. Create fresh initial migration: `dotnet ef migrations add InitialCreate`
5. Apply migration: `dotnet ef database update`
6. Restore data from backup if needed

## Connection String

The application uses PostgreSQL with the following connection string format:
```
Host=localhost;Database=prople_v3;Username=postgres;Password=postgres
```

Configure in `appsettings.json` under `ConnectionStrings:DefaultConnection`.