using backend.Enums;

namespace backend.DTOs
{
    public class TimelineResponseDto
    {
        public string Id { get; set; } = string.Empty;
        public TimelineEventType EventType { get; set; }
        public DateTime Timestamp { get; set; }
        public string Title { get; set; } = string.Empty;
        public string? Target { get; set; }
        public string Notes { get; set; } = string.Empty;
    }
}
