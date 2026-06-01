using backend.Data;
using backend.DTOs;
using backend.Interfaces;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class EmployeeService(AppDbContext context) : IEmployeeService
    {
        public async Task<Employee> CreateEmployeeAsync(CreateEmployeeDto dto)
        {
            var employee = new Employee(

                dto.Name
                , dto.Email
                , dto.Department
                , dto.Location
                , dto.AvatarUrl
            );

            context.Employees.Add(employee);
            var result = await context.SaveChangesAsync();

            if (result > 0)
            {
                return employee;
            }
            else
            {
                throw new Exception("Failed to create employee");
            }
        }

        public async Task<IEnumerable<Employee>> GetAllEmployeesAsync()
        {
            return await context.Employees.Include(e => e.Assignments).ToListAsync();
        }

        public async Task<Employee> GetEmployeeByIdAsync(string id) 
        {
            var employee = await context.Employees.Include(e => e.Assignments).FirstOrDefaultAsync(c => c.Id == id); 

            if(employee == null)
            {
                throw new Exception("Failde to fetch employee by Id"); 
            }

            return employee; 
        }

        public async Task DeleteEmployeeAsync(string id) {

            var employee = await context.Employees.FirstOrDefaultAsync() ?? throw new KeyNotFoundException("No Employee with id : " + id);

            var hasActiveAssingments = await context.Assignment.AnyAsync(a => a.Id == id && a.ReturnDate == null);

            if (hasActiveAssingments) {
                throw new InvalidOperationException("Can't delete employee with active assignments"); 
            }

            var result = context.Employees.Remove(employee);

            await context.SaveChangesAsync();


        }

        public async Task<Employee> UpdateEmployeeAsync(string id, UpdateEmployeeDto request)
        {
            if (string.IsNullOrWhiteSpace(id) || request == null)
                return null;

            var employee = await context.Employees.FirstOrDefaultAsync(c => c.Id == id);
            if (employee == null)
                return null;

            employee.UpdateProfile(
                request.Name,
                request.Email,
                request.Location,
                request.Department,
                request.AvatarUrl
            );

            await context.SaveChangesAsync();

            return employee;
        }



    }
}
