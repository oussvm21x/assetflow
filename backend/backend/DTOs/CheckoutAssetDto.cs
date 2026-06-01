namespace backend.DTOs
{
    public class CheckoutAssetDto
    {
        public string EmployeeId { get; set; } = string.Empty;
        public string AssetId { get; set; } = string.Empty;
        public DateOnly CheckoutDate { get; set; }
    }
}
