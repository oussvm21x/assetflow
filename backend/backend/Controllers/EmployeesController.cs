using backend.DTOs;
using backend.Interfaces;
using backend.Models;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class EmployeesController(IEmployeeService service) : ControllerBase
    {
        [HttpGet]
        public async Task<ActionResult<List<Employee>>> GetEmployees()
        {

            var employees = await service.GetAllEmployeesAsync();
            if (employees == null || employees.Count() == 0)
            {
                return NotFound();
            }
            return Ok(employees);
        }

        [HttpGet("{Id}")]
        public async Task<ActionResult<Employee>> GetById(string Id)
        {
            if (Id == null)
            {
                return BadRequest("Can't fetch with a null id ");
            }
            var employee = await service.GetEmployeeByIdAsync(Id);
            if (employee == null) {
                return NotFound();
            }

            return Ok(employee);
        }

        [HttpPost]
        public async Task<ActionResult<Employee>> CreatEmployee(CreateEmployeeDto dto) {

            var employee = await service.CreateEmployeeAsync(dto);

            return Created($"/api/employees/{employee.Id}", employee);
        }

        [HttpPut("{id}")]
        public async Task<ActionResult<Employee>> UpdateEmployee(string id , UpdateEmployeeDto request)  
        {
            var employee = await service.UpdateEmployeeAsync(id, request); 

            if(employee == null )
            {
                return NotFound();
            }

            return Ok(employee); 
        }


        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteEmployee(string id) 
        {
            try 
            {
                await service.DeleteEmployeeAsync(id);
                return NoContent(); 
            }
            catch (KeyNotFoundException err)
            {
               return NotFound();

            }

            catch(InvalidOperationException)
            {
               return Conflict();
            }

            
        
        }
    }
}
