namespace Prople.Api.Models;

public class Person
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string PasswordHash { get; set; } = string.Empty;
    public Role Role { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public ICollection<ProgramEntity> Programs { get; set; } = new List<ProgramEntity>();
    public ICollection<ProgramEntity> CoachedPrograms { get; set; } = new List<ProgramEntity>();
}

public enum Role { Admin, Member, Coach }
