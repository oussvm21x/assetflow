using backend.Enums;

namespace backend.DTOs
{
    public class LogEventRequest
    {
        public string AssetId { get; set; }
        public TimelineEventType EventType { get; set; }
        public string Title { get; set; }
        public string? Target { get; set; }
        public string? Notes { get; set; } 
    }
}
