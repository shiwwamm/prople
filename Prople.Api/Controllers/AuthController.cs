using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.ComponentModel.DataAnnotations;
using Prople.Api.Models;
using Prople.Api.Services;

namespace Prople.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly AppDbContext _context;
    private readonly IConfiguration _configuration;
    private readonly IPasswordService _passwordService;
    private readonly ILogger<AuthController> _logger;

    public AuthController(AppDbContext context, IConfiguration configuration, IPasswordService passwordService, ILogger<AuthController> logger)
    {
        _context = context;
        _configuration = configuration;
        _passwordService = passwordService;
        _logger = logger;
    }

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest request)
    {
        _logger.LogInformation("Login attempt for email: {Email}", request.Email);

        try
        {
            var person = await _context.People
                .FirstOrDefaultAsync(p => p.Email == request.Email);

            if (person == null)
            {
                _logger.LogWarning("Login failed: User not found for email: {Email}", request.Email);
                return Unauthorized(new { message = "Invalid email or password" });
            }

            if (!_passwordService.VerifyPassword(request.Password, person.PasswordHash))
            {
                _logger.LogWarning("Login failed: Invalid password for email: {Email}", request.Email);
                return Unauthorized(new { message = "Invalid email or password" });
            }

            var token = GenerateJwtToken(person);
            
            _logger.LogInformation("Login successful for user: {UserId} ({Email}) with role: {Role}", 
                person.Id, person.Email, person.Role);
            
            return Ok(new LoginResponse
            {
                Token = token,
                User = new UserInfo
                {
                    Id = person.Id,
                    FirstName = person.FirstName,
                    LastName = person.LastName,
                    Email = person.Email,
                    Role = person.Role
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during login for email: {Email}", request.Email);
            return StatusCode(500, new { message = "An error occurred during login" });
        }
    }

    [HttpPost("register")]
    public async Task<IActionResult> Register([FromBody] RegisterRequest request)
    {
        _logger.LogInformation("Registration attempt for email: {Email}", request.Email);

        try
        {
            if (await _context.People.AnyAsync(p => p.Email == request.Email))
            {
                _logger.LogWarning("Registration failed: Email already exists: {Email}", request.Email);
                return BadRequest(new { message = "Email already exists" });
            }

            var person = new Person
            {
                Id = Guid.NewGuid(),
                FirstName = request.FirstName,
                LastName = request.LastName,
                Email = request.Email,
                PasswordHash = _passwordService.HashPassword(request.Password),
                Role = Role.Member,
                CreatedAt = DateTime.UtcNow
            };

            _context.People.Add(person);
            await _context.SaveChangesAsync();

            _logger.LogInformation("User registered successfully: {UserId} ({Email}) {FirstName} {LastName}", 
                person.Id, person.Email, person.FirstName, person.LastName);

            var token = GenerateJwtToken(person);

            return Ok(new LoginResponse
            {
                Token = token,
                User = new UserInfo
                {
                    Id = person.Id,
                    FirstName = person.FirstName,
                    LastName = person.LastName,
                    Email = person.Email,
                    Role = person.Role
                }
            });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during registration for email: {Email}", request.Email);
            return StatusCode(500, new { message = "An error occurred during registration" });
        }
    }

    private string GenerateJwtToken(Person person)
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var key = Encoding.UTF8.GetBytes("your-super-secret-key-that-is-at-least-32-characters-long");
        
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[]
            {
                new Claim(ClaimTypes.NameIdentifier, person.Id.ToString()),
                new Claim(ClaimTypes.Email, person.Email),
                new Claim(ClaimTypes.Role, person.Role.ToString()),
                new Claim("firstName", person.FirstName),
                new Claim("lastName", person.LastName)
            }),
            Expires = DateTime.UtcNow.AddDays(7),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };

        var token = tokenHandler.CreateToken(tokenDescriptor);
        return tokenHandler.WriteToken(token);
    }

    [HttpPut("change-password")]
    [Authorize]
    public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
    {
        var currentUserId = Guid.Parse(User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? "");
        _logger.LogInformation("Password change attempt for user: {UserId}", currentUserId);

        try
        {
            if (!ModelState.IsValid)
            {
                _logger.LogWarning("Password change failed: Invalid model state for user: {UserId}", currentUserId);
                return BadRequest(ModelState);
            }

            var person = await _context.People.FindAsync(currentUserId);

            if (person == null)
            {
                _logger.LogWarning("Password change failed: User not found: {UserId}", currentUserId);
                return NotFound(new { message = "User not found" });
            }

            // Verify current password
            if (!_passwordService.VerifyPassword(request.CurrentPassword, person.PasswordHash))
            {
                _logger.LogWarning("Password change failed: Incorrect current password for user: {UserId} ({Email})", 
                    currentUserId, person.Email);
                return BadRequest(new { message = "Current password is incorrect" });
            }

            // Update to new password
            person.PasswordHash = _passwordService.HashPassword(request.NewPassword);
            await _context.SaveChangesAsync();

            _logger.LogInformation("Password changed successfully for user: {UserId} ({Email})", 
                currentUserId, person.Email);

            return Ok(new { message = "Password updated successfully" });
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error during password change for user: {UserId}", currentUserId);
            return StatusCode(500, new { message = "An error occurred while changing password" });
        }
    }
}

public class LoginRequest
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    public string Password { get; set; } = string.Empty;
}

public class RegisterRequest
{
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string FirstName { get; set; } = string.Empty;
    
    [Required]
    [StringLength(100, MinimumLength = 2)]
    public string LastName { get; set; } = string.Empty;
    
    [Required]
    [EmailAddress]
    [StringLength(255)]
    public string Email { get; set; } = string.Empty;
    
    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;
}

public class LoginResponse
{
    public string Token { get; set; } = string.Empty;
    public UserInfo User { get; set; } = new();
}

public class UserInfo
{
    public Guid Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public Role Role { get; set; }
}

public class ChangePasswordRequest
{
    [Required]
    [StringLength(100, MinimumLength = 1)]
    public string CurrentPassword { get; set; } = string.Empty;
    
    [Required]
    [StringLength(100, MinimumLength = 6)]
    public string NewPassword { get; set; } = string.Empty;
    
    [Required]
    [Compare("NewPassword", ErrorMessage = "The new password and confirmation password do not match.")]
    public string ConfirmNewPassword { get; set; } = string.Empty;
}