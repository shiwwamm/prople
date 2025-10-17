using Microsoft.EntityFrameworkCore;

namespace Prople.Api.Models;

public class AppDbContext : DbContext
{
    public DbSet<Person> People { get; set; }
    public DbSet<ProgramEntity> Programs { get; set; }

    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Person>()
            .HasMany(p => p.Programs)
            .WithMany(p => p.People);

        modelBuilder.Entity<ProgramEntity>()
            .HasOne(p => p.Coach)
            .WithMany(p => p.CoachedPrograms)
            .HasForeignKey(p => p.CoachId)
            .OnDelete(DeleteBehavior.SetNull);
        modelBuilder.Entity<Person>(entity =>
        {
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(255);
            entity.Property(e => e.PasswordHash).IsRequired().HasMaxLength(500);
            entity.HasIndex(e => e.Email).IsUnique();
        });

        modelBuilder.Entity<ProgramEntity>(entity =>
        {
            entity.Property(e => e.Name).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Description).HasMaxLength(1000);
        });
    }
}
