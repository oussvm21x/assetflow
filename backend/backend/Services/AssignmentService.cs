using backend.Data;
using backend.DTOs;
using backend.Enums;
using backend.Interfaces;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class AssignmentService(AppDbContext context , ITimelineService timelineService) : IAssignmentService 
    {
        public async Task<IEnumerable<Assignment>> GetAssignmentsAsync(bool activeOnly = false)
        {
            var query = context.Assignment
                .Include(a => a.Employee)
                .Include(a => a.Asset)
                .AsQueryable();

            // If the frontend asks for activeOnly=true, we only return assignments where the device hasn't been returned yet
            if (activeOnly)
            {
                query = query.Where(a => a.ReturnDate == null);
            }

            return await query.ToListAsync();
        }


        public async Task<Assignment> CheckoutAsync(CheckoutAssetDto request)
        {
            // 1. Find and validate Employee
            var employee = await context.Employees.FindAsync(request.EmployeeId);
            if (employee == null) throw new KeyNotFoundException("Employee not found.");

            if (employee.Status != EmployeeStatus.Active)
            {
                throw new InvalidOperationException("Cannot assign devices to an inactive employee.");
            }

            // 2. Find and validate Asset
            var asset = await context.Assets.FindAsync(request.AssetId);
            if (asset == null) throw new KeyNotFoundException("Asset not found.");

            // This domain method throws an error if the status isn't "Available"
            asset.MarkAsAssigned();

            // 3. Create the Assignment using your exact constructor
            var assignment = new Assignment(
                request.EmployeeId,
                request.AssetId,
                request.CheckoutDate
            );

            context.Assignment.Add(assignment);


            await timelineService.LogEventAsync(new LogEventRequest
            {
                AssetId = request.AssetId,
                EventType = TimelineEventType.Checkout, // Replace if your enum is named differently
                Title = "Asset Checked Out",
                Target = request.EmployeeId,
                Notes = "Device successfully assigned to employee."
            });


            // 4. Save everything in one transactional commit
            await context.SaveChangesAsync();

            return assignment;
        }

        public async Task<Assignment> ReturnAsync(string id, ReturnAssetDto request)
        {
            // 1. Find the assignment and include the connected asset
            var assignment = await context.Assignment
                .Include(a => a.Asset)
                .FirstOrDefaultAsync(a => a.Id == id);

            if (assignment == null) throw new KeyNotFoundException("Assignment not found.");

            // 2. Close the assignment using the method you wrote in Assignment.cs
            assignment.CompleteReturn(
                request.ReturnDate,
                request.Condition,
                request.Notes,
                request.HandledBy
            );

            // 3. Update the Asset status using the method you wrote in Asset.cs
            // If the condition is bad, we flag it for repair. Otherwise, it goes back to available.
            bool isDamaged = request.Condition == AssignmentCondition.Damaged ;
            assignment.Asset!.MarkAsReturned(isDamaged);


            await timelineService.LogEventAsync(new LogEventRequest
            {
                AssetId = assignment.AssetId,
                EventType = TimelineEventType.Return, // Replace if your enum is named differently
                Title = "Asset Returned",
                Target = request.HandledBy,
                Notes = $"Condition: {request.Condition}. Notes: {request.Notes}"
            });

            // 4. Save everything in one transaction
            await context.SaveChangesAsync();



            return assignment;
        }

        public async Task<IEnumerable<Assignment>> GetEmployeeHistoryAsync(string employeeId)
        {
            return await context.Assignment
                .Include(a => a.Asset)
                .Where(a => a.EmployeeId == employeeId)
                .OrderByDescending(a => a.CheckoutDate)
                .ToListAsync();
        }

        public async Task<IEnumerable<Assignment>> GetAssetHistoryAsync(string assetId)
        {
            return await context.Assignment
                .Include(a => a.Employee)
                .Where(a => a.AssetId == assetId)
                .OrderByDescending(a => a.CheckoutDate)
                .ToListAsync();
        }
    }
}
