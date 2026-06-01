using backend.DTOs;
using backend.Models;

namespace backend.Interfaces
{
    public interface IAssignmentService
    {
        Task<IEnumerable<Assignment>> GetAssignmentsAsync(bool activeOnly = false);

        Task<Assignment> CheckoutAsync(CheckoutAssetDto request);

        Task<Assignment> ReturnAsync(string id, ReturnAssetDto request);

        Task<IEnumerable<Assignment>> GetEmployeeHistoryAsync(string employeeId);
        Task<IEnumerable<Assignment>> GetAssetHistoryAsync(string assetId);
    }
}
