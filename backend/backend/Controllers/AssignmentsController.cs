using backend.DTOs;
using backend.Interfaces;
using backend.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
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
                var assignment = await assignmentService.CheckoutAsync(request);
                return Created($"/api/assignments/{assignment.Id}", assignment);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new { message = ex.Message });
            }
            catch (InvalidOperationException ex)
            {
                // Returns a clean 400 Bad Request to React if the asset is already taken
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
