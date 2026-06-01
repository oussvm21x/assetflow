using backend.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace backend.Controllers
{
    [Authorize]
    [Route("api")]
    [ApiController]
    public class TimelineController(ITimelineService timelineService) : ControllerBase
    {
        // Route 1: Asset-specific timeline (Required by UI)
        [HttpGet("assets/{assetId}/timeline")]
        public async Task<IActionResult> GetAssetTimeline(string assetId)
        {
            var timeline = await timelineService.GetAssetTimelineAsync(assetId);
            return Ok(timeline);
        }

        // Route 2: Global timeline (Optional cross-asset log)
        [HttpGet("timeline")]
        public async Task<IActionResult> GetGlobalTimeline()
        {
            // You can add this method to your ITimelineService later if you want the global feed
            return Ok(new { message = "Global timeline coming soon!" });
        }
    }
}