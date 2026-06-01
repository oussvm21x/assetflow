using backend.DTOs;
using backend.Models;

namespace backend.Interfaces
{
    public interface IEmployeeService
    {
        Task<Employee> CreateEmployeeAsync(CreateEmployeeDto dto);

        Task<IEnumerable<Employee>> GetAllEmployeesAsync();

        Task<Employee> GetEmployeeByIdAsync(string id);

        Task<Employee> UpdateEmployeeAsync(string id, UpdateEmployeeDto request);
        Task DeleteEmployeeAsync(string id); 
    }
}
