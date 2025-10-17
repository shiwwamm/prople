using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Prople.Api.Migrations
{
    /// <inheritdoc />
    public partial class SeedDemoData : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Insert demo users
            migrationBuilder.InsertData(
                table: "People",
                columns: new[] { "Id", "FirstName", "LastName", "Email", "PasswordHash", "Role", "CreatedAt" },
                values: new object[,]
                {
                    { Guid.Parse("c7762224-ed95-45c0-b91f-1eca091811cc"), "Admin", "User", "admin@prople.com", "twQqhfM1uQ1rBWt3G9kP1ZzH3N9xhGE8F3o8auGmgCA=", 0, new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                    { Guid.Parse("8ebca801-df3c-4b9f-9d25-9b8f5d032e23"), "Coach", "User", "coach@prople.com", "QQujzS3A2Yfj32K8Vpp4u1uKsuRlOAj8+5vZCYN/ihU=", 2, new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) },
                    { Guid.Parse("db0126bb-3cda-470c-83dd-4fbd0d74103d"), "Member", "User", "member@prople.com", "phs9F0yPp4wv2thug5FCp014NNRXUV2OCix/wIWTSxQ=", 1, new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc) }
                });

            // Insert demo programs
            migrationBuilder.InsertData(
                table: "Programs",
                columns: new[] { "Id", "Name", "Description", "StartDate", "EndDate", "CoachId" },
                values: new object[,]
                {
                    { Guid.Parse("386abf57-a704-46e3-b3f9-5b1f08dbc794"), "Future Leadership Program", "A comprehensive leadership development program for emerging leaders", new DateTime(2024, 12, 1, 0, 0, 0, DateTimeKind.Utc), new DateTime(2025, 3, 1, 0, 0, 0, DateTimeKind.Utc), Guid.Parse("8ebca801-df3c-4b9f-9d25-9b8f5d032e23") },
                    { Guid.Parse("819b31a1-a04c-42d5-9e47-6b046fa8d005"), "Past Training Program", "Historical training program for reference", new DateTime(2024, 7, 1, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 9, 1, 0, 0, 0, DateTimeKind.Utc), null },
                    { Guid.Parse("c1cab332-3c7c-4650-8c5f-f52ef4084e4f"), "Current Skills Workshop", "Ongoing skills development workshop", new DateTime(2024, 10, 1, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 12, 1, 0, 0, 0, DateTimeKind.Utc), null },
                    { Guid.Parse("e81a67cc-9f6d-489a-a325-d47aef32394e"), "Team Building Program", "Interactive team building activities", new DateTime(2024, 11, 1, 0, 0, 0, DateTimeKind.Utc), new DateTime(2024, 11, 15, 0, 0, 0, DateTimeKind.Utc), null }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Remove demo data
            migrationBuilder.DeleteData(
                table: "Programs",
                keyColumn: "Id",
                keyValues: new object[]
                {
                    Guid.Parse("386abf57-a704-46e3-b3f9-5b1f08dbc794"),
                    Guid.Parse("819b31a1-a04c-42d5-9e47-6b046fa8d005"),
                    Guid.Parse("c1cab332-3c7c-4650-8c5f-f52ef4084e4f"),
                    Guid.Parse("e81a67cc-9f6d-489a-a325-d47aef32394e")
                });

            migrationBuilder.DeleteData(
                table: "People",
                keyColumn: "Id",
                keyValues: new object[]
                {
                    Guid.Parse("c7762224-ed95-45c0-b91f-1eca091811cc"),
                    Guid.Parse("8ebca801-df3c-4b9f-9d25-9b8f5d032e23"),
                    Guid.Parse("db0126bb-3cda-470c-83dd-4fbd0d74103d")
                });
        }
    }
}
