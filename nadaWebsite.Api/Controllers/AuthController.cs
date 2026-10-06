using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.IdentityModel.Tokens;
using nadaWebsite.Api.DTOs.Auth;

namespace nadaWebsite.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IConfiguration _configuration;

    public AuthController(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    [HttpPost("login")]
    public ActionResult<LoginResponse> Login(
        [FromBody] LoginRequest request)
    {
        if (string.IsNullOrWhiteSpace(request.Username) ||
            string.IsNullOrWhiteSpace(request.Password))
        {
            return BadRequest(new LoginResponse
            {
                Success = false,
                Message = "يرجى إدخال اسم المستخدم وكلمة المرور"
            });
        }

        var adminUsername =
            _configuration["Admin:Username"];

        var adminPassword =
            _configuration["Admin:Password"];

        if (request.Username != adminUsername ||
            request.Password != adminPassword)
        {
            return Unauthorized(new LoginResponse
            {
                Success = false,
                Message = "اسم المستخدم أو كلمة المرور غير صحيحة"
            });
        }

        var key = _configuration["Jwt:Key"]
            ?? throw new InvalidOperationException(
                "JWT key is missing.");

        var issuer = _configuration["Jwt:Issuer"]
            ?? throw new InvalidOperationException(
                "JWT issuer is missing.");

        var audience = _configuration["Jwt:Audience"]
            ?? throw new InvalidOperationException(
                "JWT audience is missing.");

        var expiresInHours =
            _configuration.GetValue<int>(
                "Jwt:ExpiresInHours");

        var claims = new List<Claim>
        {
            new Claim(
                ClaimTypes.Name,
                adminUsername ?? "admin"),

            new Claim(
                ClaimTypes.Role,
                "Admin")
        };

        var securityKey =
            new SymmetricSecurityKey(
                Encoding.UTF8.GetBytes(key));

        var credentials =
            new SigningCredentials(
                securityKey,
                SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddHours(
                expiresInHours > 0
                    ? expiresInHours
                    : 8),
            signingCredentials: credentials);

        var tokenString =
            new JwtSecurityTokenHandler()
                .WriteToken(token);

        return Ok(new LoginResponse
        {
            Success = true,
            Token = tokenString,
            Username = adminUsername ?? "admin",
            Message = "تم تسجيل الدخول بنجاح"
        });
    }
}