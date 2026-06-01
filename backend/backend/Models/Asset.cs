using backend.Enums;
using System;

namespace backend.Models
{
    public class Asset
    {
        public string Id { get; private set; } = string.Empty;

        public string SerialNumber { get; private set; } = string.Empty;

        public AssetCategory Category { get; private set; }

        public AssetStatus Status { get; private set; }

        public string Model { get; private set; } = string.Empty;

        public DateOnly PurchaseDate { get; private set; }

        public DateOnly WarrantyExpirationDate { get; private set; }

        public string? VendorId { get; private set; } = null;

        public float? Cost { get; private set; } = null;

        public ICollection<Assignment> Assignments { get; private set; } = new List<Assignment>();

        public ICollection<TimelineEvent> TimelineEvents { get; private set; } = new List<TimelineEvent>();

        protected Asset() { }

        public Asset(string serialNumber, AssetCategory category, string model, DateOnly purchaseDate, DateOnly warrantyExpirationDate, string? vendorId = null, float? cost = null)
        {
            Id = Guid.NewGuid().ToString();
            SerialNumber = serialNumber ?? string.Empty;
            Category = category;
            Status = AssetStatus.Available;
            Model = model ?? string.Empty;
            PurchaseDate = purchaseDate;
            WarrantyExpirationDate = warrantyExpirationDate;
            VendorId = vendorId;
            Cost = cost;
        }

        public void MarkAsAssigned()
        {
            // Only allow assigning when available
            if (Status != AssetStatus.Available)
            {
                throw new InvalidOperationException("Asset must be Available to be assigned.");
            }

            Status = AssetStatus.Assigned;
        }

        public void MarkAsReturned(bool isDamaged)
        {
            if (isDamaged)
            {
                Status = AssetStatus.InRepair;
            }
            else
            {
                Status = AssetStatus.Available;
            }
        }

        public void CompleteRepair()
        {
            if (Status != AssetStatus.InRepair)
            {
                throw new InvalidOperationException("Asset is not currently in repair.");
            }

            Status = AssetStatus.Available;
        }

        public void UpdateDetails(
            string? serialNumber = null,
            AssetCategory? category = null,
            string? model = null,
            DateOnly? purchaseDate = null,
            DateOnly? warrantyExpirationDate = null,
            string? vendorId = null,
            float? cost = null)
            {
                if (!string.IsNullOrWhiteSpace(serialNumber)) SerialNumber = serialNumber;
                if (category.HasValue) Category = category.Value;
                if (!string.IsNullOrWhiteSpace(model)) Model = model;
                if (purchaseDate.HasValue) PurchaseDate = purchaseDate.Value;
                if (warrantyExpirationDate.HasValue) WarrantyExpirationDate = warrantyExpirationDate.Value;
                if (!string.IsNullOrWhiteSpace(vendorId)) VendorId = vendorId;
                if (cost.HasValue) Cost = cost;
            }
        }
}
