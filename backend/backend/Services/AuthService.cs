using backend.Data;
using backend.DTOs;
using backend.Interfaces;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using static backend.DTOs.AuthDtos;

namespace backend.Services
{


    public class AuthService(AppDbContext context, IConfiguration config ) : IAuthService
    {
        public AuthResponse? Login(LoginRequest request)
        {
            Console.WriteLine($"\n--- [AUTH DEBUG] LOGIN ATTEMPT: {request.Email} ---");

            var user = context.Employees.SingleOrDefault(e => e.Email == request.Email);

            if (user == null)
            {
                Console.WriteLine("[AUTH DEBUG] FAILED: Email not found in the database.");
                return null;
            }

            if (string.IsNullOrEmpty(user.PasswordHash))
            {
                Console.WriteLine("[AUTH DEBUG] FAILED: User found, but PasswordHash is empty/null.");
                return null;
            }

            Console.WriteLine($"[AUTH DEBUG] User found! Hash starts with: {user.PasswordHash.Substring(0, Math.Min(15, user.PasswordHash.Length))}...");

            bool isPasswordValid = BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash);

            if (!isPasswordValid)
            {
                Console.WriteLine("[AUTH DEBUG] FAILED: Password typed does not match the database Hash.");
                return null;
            }

            Console.WriteLine("[AUTH DEBUG] SUCCESS: Password verified perfectly.");

            // 4. Verification passed. Build the JWT payload using the REAL database data.
            var key = Encoding.UTF8.GetBytes(config["Jwt:Key"] ?? throw new InvalidOperationException("JWT Key is missing"));
            // 1. Spoon-feed the compiler by pulling the strings out into hard variables first
            string safeId = user.Id ?? string.Empty;
            string safeEmail = user.Email ?? string.Empty;
            string safeRole = user.Role.ToString();

            // 2. Explicitly define the array using the full system path
            var claims = new System.Security.Claims.Claim[]
            {
                new System.Security.Claims.Claim(ClaimTypes.NameIdentifier, safeId),
                new System.Security.Claims.Claim(ClaimTypes.Email, safeEmail),
                new System.Security.Claims.Claim(ClaimTypes.Role, safeRole)
            };

            var tokenDescriptor = new SecurityTokenDescriptor
            {
                Subject = new ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddHours(2), // Token valid for 2 hours
                Issuer = config["Jwt:Issuer"],
                Audience = config["Jwt:Audience"],
                SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
            };

            var tokenHandler = new JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);

            // Return the real user details to the React frontend
            return new AuthResponse(tokenHandler.WriteToken(token), user.Id, user.Name, user.Role.ToString());
        }


    }
}