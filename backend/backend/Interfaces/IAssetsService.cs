using backend.DTOs;
using backend.Models;

namespace backend.Interfaces
{
    public interface IAssetsService
    {
        Task<Asset> CreateAssetAsync(CreatAssetsDto dto);

        Task<IEnumerable<Asset>> GetAllAssetsAync();

        Task<Asset?> GetAssetByIdAssync(string id);

        Task<IEnumerable<Asset>> GetAvailableAssets();

        Task<Asset?> UpdateAssetAsync(string id, UpdateAssetsDto request); 

        Task<Asset?> CompleteRepairAsync(string id);


    }

}
