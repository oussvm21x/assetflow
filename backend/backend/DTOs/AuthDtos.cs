namespace backend.DTOs
{
    public class AuthDtos
    {
        public record LoginRequest(string Email, string Password);

        public record AuthResponse(string Token, string EmployeeId, string Name, string Role);
    }
}

