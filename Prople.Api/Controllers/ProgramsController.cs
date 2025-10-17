using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using Prople.Api.Models;

namespace Prople.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProgramsController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly ILogger<ProgramsController> _logger;

    public ProgramsController(AppDbContext context, ILogger<ProgramsController> logger)
    {
        _context = context;
        _logger = logger;
    }

    [HttpGet]
    [Authorize(Policy = "AllRoles")]
    public async Task<IActionResult> GetAll()
    {
        var currentUserId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "");
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        _logger.LogInformation("Getting all programs - Requested by user: {UserId} with role: {Role}", 
            currentUserId, currentUserRole);

        try
        {
            IQueryable<ProgramEntity> query = _context.Programs
                .Include(p => p.People)
                .Include(p => p.Coach);

            if (currentUserRole == "Coach")
            {
                _logger.LogDebug("Filtering programs for coach: {UserId}", currentUserId);
                query = query.Where(p => p.CoachId == currentUserId || p.People.Any(person => person.Id == currentUserId));
            }

            var programs = await query.ToListAsync();
            
            _logger.LogInformation("Retrieved {Count} programs for user: {UserId} with role: {Role}", 
                programs.Count, currentUserId, currentUserRole);
            
            return Ok(programs);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving programs for user: {UserId}", currentUserId);
            return StatusCode(500, new { message = "An error occurred while retrieving programs" });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var program = await _context.Programs
            .Include(p => p.People)
            .FirstOrDefaultAsync(p => p.Id == id);
        
        if (program == null)
            return NotFound();
        
        return Ok(program);
    }

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create(CreateProgramRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        var program = new ProgramEntity
        {
            Id = Guid.NewGuid(),
            Name = request.Name,
            Description = request.Description,
            StartDate = request.StartDate,
            EndDate = request.EndDate,
            CoachId = request.CoachId
        };

        if (request.CoachId.HasValue)
        {
            var coach = await _context.People.FindAsync(request.CoachId.Value);
            if (coach == null || coach.Role != Role.Coach)
            {
                return BadRequest("Invalid coach selected");
            }
        }
        
        _context.Programs.Add(program);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetById), new { id = program.Id }, program);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, ProgramEntity program)
    {
        if (id != program.Id)
            return BadRequest();

        var existingProgram = await _context.Programs.FindAsync(id);
        if (existingProgram == null)
            return NotFound();

        existingProgram.Name = program.Name;
        existingProgram.Description = program.Description;
        existingProgram.StartDate = program.StartDate;
        existingProgram.EndDate = program.EndDate;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var program = await _context.Programs.FindAsync(id);
        if (program == null)
            return NotFound();

        _context.Programs.Remove(program);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{programId}/assign-coach/{coachId}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> AssignCoach(Guid programId, Guid coachId)
    {
        var program = await _context.Programs.FindAsync(programId);
        var coach = await _context.People.FindAsync(coachId);

        if (program == null || coach == null)
            return NotFound();

        if (coach.Role != Role.Coach)
            return BadRequest("Person must have Coach role");

        program.CoachId = coachId;
        await _context.SaveChangesAsync();

        return Ok();
    }

    [HttpDelete("{programId}/remove-coach")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> RemoveCoach(Guid programId)
    {
        var program = await _context.Programs.FindAsync(programId);
        if (program == null)
            return NotFound();

        program.CoachId = null;
        await _context.SaveChangesAsync();

        return Ok();
    }

    [HttpPost("{programId}/people/{personId}")]
    public async Task<IActionResult> AssignPerson(Guid programId, Guid personId)
    {
        var program = await _context.Programs
            .Include(p => p.People)
            .FirstOrDefaultAsync(p => p.Id == programId);
        
        var person = await _context.People.FindAsync(personId);

        if (program == null || person == null)
            return NotFound();

        if (!program.People.Contains(person))
        {
            program.People.Add(person);
            await _context.SaveChangesAsync();
        }

        return Ok();
    }

    [HttpDelete("{programId}/people/{personId}")]
    public async Task<IActionResult> RemovePerson(Guid programId, Guid personId)
    {
        var program = await _context.Programs
            .Include(p => p.People)
            .FirstOrDefaultAsync(p => p.Id == programId);
        
        var person = await _context.People.FindAsync(personId);

        if (program == null || person == null)
            return NotFound();

        program.People.Remove(person);
        await _context.SaveChangesAsync();
        return Ok();
    }
}

public class CreateProgramRequest
{
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public Guid? CoachId { get; set; }
}