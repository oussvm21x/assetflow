using backend.DTOs;
using backend.Interfaces;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;

namespace backend.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AssignmentsController(IAssignmentService assignmentService) : ControllerBase
    {
        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] bool activeOnly = false)
        {
            var assignments = await assignmentService.GetAssignmentsAsync(activeOnly);

            return Ok(assignments);
        }

        [HttpGet("/api/employees/{employeeId}/assignments")]
        public async Task<IActionResult> GetEmployeeHistory(string employeeId)
        {
            var history = await assignmentService.GetEmployeeHistoryAsync(employeeId);

            return Ok(history);
        }

        [HttpGet("/api/assets/{assetId}/assignments")]
        public async Task<IActionResult> GetAssetHistory(string assetId)
        {
            var history = await assignmentService.GetAssetHistoryAsync(assetId);

            return Ok(history);
        }

        
        [HttpPost]
        public async Task<IActionResult> Checkout([FromBody] CheckoutAssetDto request)
        {
            try
            {
                // ADDED: Extract who is making the checkout request
                var actorId = User.FindFirstValue(ClaimTypes.NameIdentifier);
                Console.WriteLine($"\n---> CHECKOUT ACTION LOGGED BY ADMIN ID: {actorId}\n");

                var assignment = await assignmentService.CheckoutAsync(request);
                return Created($"/api/assignments/{assignment.Id}", assignment);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }


        [HttpPost("{id}/return")]
        public async Task<IActionResult> ReturnAsset(string id, [FromBody] ReturnAssetDto request)
        {
            try
            {
                var assignment = await assignmentService.ReturnAsync(id, request);
                return Ok(assignment);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                // This catches cases where they try to return an item that is already returned
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
