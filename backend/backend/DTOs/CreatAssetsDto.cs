using backend.Enums;
using backend.Models;

namespace backend.DTOs
{
    public class CreatAssetsDto
    {


        public string SerialNumber { get;  set; } 

        public AssetCategory Category { get;  set; }

        public string Model { get;  set; } 

        public DateOnly PurchaseDate { get;  set; }

        public DateOnly WarrantyExpirationDate { get;  set; }

        public string? VendorId { get;  set; } 

        public float? Cost { get;  set; } 

    
    }
}
