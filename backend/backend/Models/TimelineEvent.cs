using backend.Enums;

namespace backend.Models
{
    public class TimelineEvent
    {
        public string Id { get; private set; } = string.Empty;

        public string AssetId { get; private set; } = string.Empty;

        public TimelineEventType EventType { get; private set; }

        public DateTime Timestamp { get; private set; } = DateTime.UtcNow;

        public string Title { get; private set; } = string.Empty;

        public string? Target { get; private set; } = null; // Could be EmployeeId for assignment events or VendorId for purchase events

        public string Notes { get; private set; } = string.Empty; // Additional details about the event

        public Asset? Asset { get; private set; }

        protected TimelineEvent() { }

        public TimelineEvent(string assetId, TimelineEventType eventType, DateTime timestamp, string title, string? target = null, string? notes = null)
        {
            Id = Guid.NewGuid().ToString();
            AssetId = assetId ?? string.Empty;
            EventType = eventType;
            Timestamp = timestamp;
            Title = title ?? string.Empty;
            Target = target;
            Notes = notes ?? string.Empty;
        }



    }
}
