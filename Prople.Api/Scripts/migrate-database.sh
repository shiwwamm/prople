#!/bin/bash

set -e

if ! command -v dotnet-ef &> /dev/null; then
    echo "dotnet-ef tool not found. Installing..."
    dotnet tool install --global dotnet-ef
    export PATH="$PATH:$HOME/.dotnet/tools"
fi

cd "$(dirname "$0")/.."

echo "Current directory: $(pwd)"


apply_migrations() {
    echo "Applying database migrations..."
    dotnet ef database update
    echo "Migrations applied successfully!"
}

show_status() {
    echo "Migration Status:"
    dotnet ef migrations list
}

create_migration() {
    if [ -z "$2" ]; then
        echo "Please provide a migration name"
        echo "Usage: $0 create <MigrationName>"
        exit 1
    fi
    
    echo "Creating new migration: $2"
    dotnet ef migrations add "$2"
    echo "Migration created successfully!"
}


rollback_migration() {
    echo "Rolling back to previous migration..."
    dotnet ef database update 0
    echo "Rollback completed!"
}

reset_database() {
    echo "WARNING: This will destroy all data in the database!"
    read -p "Are you sure you want to continue? (y/N): " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        echo "Dropping database..."
        dotnet ef database drop --force
        echo "Applying all migrations..."
        dotnet ef database update
        echo  reset completed!"
    else
        echo "Operation cancelled"
    fi
}

# Main command handling
case "${1:-help}" in
    "migrate")
        apply_migrations
        ;;
    "rollback")
        rollback_migration
        ;;
    "status")
        show_status
        ;;
    "create")
        create_migration "$@"
        ;;
    "reset")
        reset_database
        ;;
    "seed")
        apply_migrations
        ;;
    "help"|*)
        show_help
        ;;
esac

echo ""
echo "Database operation completed!"