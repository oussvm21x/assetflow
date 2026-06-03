using backend.Data;
using backend.DTOs;
using backend.Enums;
using backend.Interfaces;
using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Services
{
    public class AssetsService(AppDbContext context, ITimelineService timelineService) : IAssetsService
    {
        public async Task<Asset> CreateAssetAsync(CreatAssetsDto dto)
        {
            var asset = new Asset(
                dto.SerialNumber
                , dto.Category
                , dto.Model
                , dto.PurchaseDate
                , dto.WarrantyExpirationDate
                , dto.VendorId
                , dto.Cost
            );

            context.Assets.Add(asset);
            var result = await context.SaveChangesAsync();

            if (result == null)
            {
                throw new Exception();

            }
            return asset;
        }

        public async Task<IEnumerable<Asset>> GetAllAssetsAync()
        {
            var assets = await context.Assets.ToListAsync();

            if (!assets.Any())
            {
                throw new InvalidOperationException("The asset database is empty. Seed data is required to proceed.");
            }

            return assets; 
        }

        public async Task<Asset?> GetAssetByIdAssync(string id)
        {
            var asset = await context.Assets.FirstOrDefaultAsync(c => c.Id == id);
            return asset; 
        }

        public async Task<IEnumerable<Asset>> GetAvailableAssets() 
        {

            return await context.Assets.Where(x => x.Status == AssetStatus.Available).ToListAsync(); 

        }

        public async Task<Asset?> UpdateAssetAsync(string id, UpdateAssetsDto request)
        {
            // 1. Find the existing asset
            var asset = await context.Assets.FindAsync(id);
            if (asset == null)
            {
                return null;
            }

            // 2. Pass all parameters. If any are null, the model safely ignores them.
            asset.UpdateDetails(
                request.SerialNumber,
                request.Category,
                request.Model,
                request.PurchaseDate,
                request.WarrantyExpirationDate,
                request.VendorId,
                request.Cost
            );

            // 3. Save to the database
            await context.SaveChangesAsync();

            return asset;
        }

        public async Task<Asset?> CompleteRepairAsync(string id)
        {
            var asset = await context.Assets.FindAsync(id);
            if (asset == null)
            {
                return null;
            }

            asset.CompleteRepair();

            await timelineService.LogEventAsync(new LogEventRequest
            {
                AssetId = id,
                EventType = TimelineEventType.Repair, // Or another relevant type if you prefer
                Title = "Repair Completed",
                Target = "Hardware Lab", // Or however it was handled
                Notes = "Asset has been repaired and is now available for assignment."
            });

            await context.SaveChangesAsync();
            return asset;
        }
    }
}
