using backend.Data;
using backend.DTOs;
using backend.Enums;
using backend.Interfaces;
using backend.Models;
using Microsoft.EntityFrameworkCore;
using System;

namespace backend.Services
{
    public class TimelineService(AppDbContext context) : ITimelineService
    {
        public async Task<IEnumerable<TimelineEvent>> GetAssetTimelineAsync(string assetId)
        {
            return await context.TimelineEvents // Make sure this matches your DbSet name in AppDbContext
                .Where(t => t.AssetId == assetId)
                .OrderByDescending(t => t.Timestamp)
                .ToListAsync();
        }

        public async Task LogEventAsync(LogEventRequest request)
        {
            // Using your exact constructor
            var timelineEvent = new TimelineEvent(request.AssetId, request.EventType, DateTime.UtcNow, request.Title, request.Target, request.Notes);

            context.TimelineEvents.Add(timelineEvent);
            await context.SaveChangesAsync();
        }
    }
}