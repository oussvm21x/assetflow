using backend.DTOs;
using backend.Enums;
using backend.Models;

namespace backend.Interfaces
{
    public interface ITimelineService
    {
        Task<IEnumerable<TimelineEvent>> GetAssetTimelineAsync(string assetId);

        // Updated to match your exact constructor
        Task LogEventAsync(LogEventRequest request);
    }
}
