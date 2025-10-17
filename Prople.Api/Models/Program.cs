namespace Prople.Api.Models;

public class ProgramEntity
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    
    public Guid? CoachId { get; set; }
    public Person? Coach { get; set; }
    
    public ICollection<Person> People { get; set; } = new List<Person>();
}
