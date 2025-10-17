using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;
using System.ComponentModel.DataAnnotations;
using Prople.Api.Models;
using Prople.Api.Services;

namespace Prople.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PeopleController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IPasswordService _passwordService;
    private readonly ILogger<PeopleController> _logger;

    public PeopleController(AppDbContext context, IPasswordService passwordService, ILogger<PeopleController> logger)
    {
        _context = context;
        _passwordService = passwordService;
        _logger = logger;
    }

    [HttpGet]
    [Authorize(Policy = "AllRoles")]
    public async Task<IActionResult> GetAll()
    {
        var currentUserId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;
        
        _logger.LogInformation("Getting all people - Requested by user: {UserId} with role: {Role}", 
            currentUserId, currentUserRole);

        try
        {
            var people = await _context.People
                .Include(p => p.Programs)
                .Include(p => p.CoachedPrograms)
                .OrderByDescending(p => p.CreatedAt)
                .ToListAsync();

            _logger.LogInformation("Retrieved {Count} people for user: {UserId}", people.Count, currentUserId);
            return Ok(people);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error retrieving people for user: {UserId}", currentUserId);
            return StatusCode(500, new { message = "An error occurred while retrieving people" });
        }
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var person = await _context.People
            .Include(p => p.Programs)
            .FirstOrDefaultAsync(p => p.Id == id);
        
        if (person == null)
            return NotFound();
        
        return Ok(person);
    }

    [HttpPost]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Create(CreatePersonWithPasswordRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        if (await _context.People.AnyAsync(p => p.Email == request.Email))
        {
            return BadRequest(new { message = "Email already exists" });
        }

        var person = new Person
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName,
            LastName = request.LastName,
            Email = request.Email,
            PasswordHash = _passwordService.HashPassword(request.Password),
            Role = request.Role,
            CreatedAt = DateTime.UtcNow
        };
        
        _context.People.Add(person);
        await _context.SaveChangesAsync();
        
        return CreatedAtAction(nameof(GetById), new { id = person.Id }, person);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(Guid id, Person person)
    {
        if (id != person.Id)
            return BadRequest();

        var existingPerson = await _context.People.FindAsync(id);
        if (existingPerson == null)
            return NotFound();

        existingPerson.FirstName = person.FirstName;
        existingPerson.LastName = person.LastName;
        existingPerson.Email = person.Email;
        existingPerson.Role = person.Role;

        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var person = await _context.People.FindAsync(id);
        if (person == null)
            return NotFound();

        _context.People.Remove(person);
        await _context.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{personId}/programs/{programId}")]
    [Authorize(Policy = "AdminOrCoach")]
    public async Task<IActionResult> AssignToProgram(Guid personId, Guid programId)
    {
        var currentUserId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "");
        var currentUserRole = User.FindFirst(ClaimTypes.Role)?.Value;

        var person = await _context.People
            .Include(p => p.Programs)
            .FirstOrDefaultAsync(p => p.Id == personId);
        
        var program = await _context.Programs
            .Include(p => p.Coach)
            .FirstOrDefaultAsync(p => p.Id == programId);

        if (person == null || program == null)
            return NotFound();

        if (currentUserRole == "Coach" && program.CoachId != currentUserId)
            return Forbid("You can only assign people to programs you coach");

        if (!person.Programs.Contains(program))
        {
            person.Programs.Add(program);
            await _context.SaveChangesAsync();
        }

        return Ok();
    }

    [HttpDelete("{personId}/programs/{programId}")]
    public async Task<IActionResult> RemoveFromProgram(Guid personId, Guid programId)
    {
        var person = await _context.People
            .Include(p => p.Programs)
            .FirstOrDefaultAsync(p => p.Id == personId);
        
        var program = await _context.Programs.FindAsync(programId);

        if (person == null || program == null)
            return NotFound();

        person.Programs.Remove(program);
        await _context.SaveChangesAsync();
        return Ok();
    }

    [HttpPut("{id}/role")]
    [Authorize(Policy = "AdminOnly")]
    public async Task<IActionResult> UpdateRole(Guid id, [FromBody] UpdateRoleRequest request)
    {
        if (!ModelState.IsValid)
            return BadRequest(ModelState);

        // Validate that the role is a valid enum value
        if (!Enum.IsDefined(typeof(Role), request.Role))
        {
            return BadRequest(new { message = "Invalid role value. Valid roles are: Admin (0), Member (1), Coach (2)" });
        }

        var person = await _context.People.FindAsync(id);
        if (person == null)
            return NotFound();

        person.Role = request.Role;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Role updated successfully" });
    }
}

public class CreatePersonWithPasswordRequest
{
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
    public Role Role { get; set; }
}

public class UpdateRoleRequest
{
    [Required]
    [EnumDataType(typeof(Role), ErrorMessage = "Invalid role value. Valid roles are: Admin (0), Member (1), Coach (2)")]
    public Role Role { get; set; }
}
