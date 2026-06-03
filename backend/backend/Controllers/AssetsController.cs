using backend.DTOs;
using backend.Interfaces;
using backend.Models;
using backend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class AssetsController(IAssetsService service) : ControllerBase
    {

        [HttpGet]
        public async Task<IActionResult> GetAllAssetsAync()
        {
            var assets = await service.GetAllAssetsAync();
            return Ok(assets);
        }

        [HttpGet("available")]
        public async Task<IActionResult> GetAvailables() 
        {
            var assets = await service.GetAvailableAssets(); 
            if ( assets.Any() )
            {
                return NotFound(); 
            }

            return Ok(assets); 
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetAsset(string id)
        {
            var assets = await service.GetAssetByIdAssync(id);
            if (assets == null)
            {
                return NotFound();             
            }
            return Ok(assets);
        }



        [HttpPost]
        public async Task<IActionResult> CreateAsset( CreatAssetsDto dto )
        {
            var asset = await service.CreateAssetAsync( dto );
            
            if ( asset == null ) {
                
                return BadRequest("Failed to create asset.");

            }
            return Ok( asset );
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Update(string id, UpdateAssetsDto request)
        {
            var asset = await service.UpdateAssetAsync(id, request);

            if (asset == null)
            {
                return NotFound();
            }

            return Ok(asset);
        }

        [HttpPost("{id}/repair/complete")]
        public async Task<IActionResult> CompleteRepair(string id)
        {
            try
            {
                var asset = await service.CompleteRepairAsync(id);
                if (asset == null)
                {
                    return NotFound();
                }
                return Ok(asset);
            }
            catch (InvalidOperationException ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
