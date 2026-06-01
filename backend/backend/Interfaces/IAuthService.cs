using static backend.DTOs.AuthDtos;

namespace backend.Interfaces
{
    public interface IAuthService
    {
        AuthResponse? Login(LoginRequest request);
    }
}
