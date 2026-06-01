using backend.Enums;

namespace backend.DTOs
{
    public class UpdateAssetsDto
    {
        public string? SerialNumber { get; set; }
        public AssetCategory? Category { get; set; }
        public string? Model { get; set; }
        public DateOnly? PurchaseDate { get; set; }
        public DateOnly? WarrantyExpirationDate { get; set; }
        public string? VendorId { get; set; }
        public float? Cost { get; set; }
    }
}
