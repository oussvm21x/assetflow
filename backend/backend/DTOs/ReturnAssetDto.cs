using backend.Enums;

namespace backend.DTOs
{
    public class ReturnAssetDto
    {
        public DateOnly ReturnDate { get; set; }
        public AssignmentCondition Condition { get; set; }
        public string Notes { get; set; } = string.Empty;
        public string HandledBy { get; set; } = string.Empty;
    }
}
