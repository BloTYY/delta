using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;
using System.Security.Claims;

namespace prob.var.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DeliveryController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public DeliveryController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("track/{orderId}")]
    public async Task<ActionResult<object>> TrackDelivery(int orderId)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var order = await _context.Orders
            .FirstOrDefaultAsync(o => o.Id == orderId && o.UserId == userId);

        if (order == null)
            return NotFound();

        var tracking = await _context.DeliveryTrackings
            .Include(dt => dt.DeliveryEvents)
            .FirstOrDefaultAsync(dt => dt.OrderId == orderId);

        if (tracking == null)
            return NotFound(new { message = "Tracking information not found" });

        return Ok(new
        {
            tracking.TrackingNumber,
            tracking.CurrentLatitude,
            tracking.CurrentLongitude,
            tracking.CurrentLocation,
            tracking.EstimatedDeliveryDate,
            tracking.LastUpdatedAt,
            OrderStatus = order.Status.ToString(),
            Events = tracking.DeliveryEvents
                .OrderBy(e => e.EventDate)
                .Select(e => new
                {
                    e.EventDescription,
                    e.Location,
                    e.Latitude,
                    e.Longitude,
                    e.EventDate
                })
        });
    }

    [HttpGet("tracking-number/{trackingNumber}")]
    public async Task<ActionResult<object>> TrackByNumber(string trackingNumber)
    {
        var tracking = await _context.DeliveryTrackings
            .Include(dt => dt.Order)
            .Include(dt => dt.DeliveryEvents)
            .FirstOrDefaultAsync(dt => dt.TrackingNumber == trackingNumber);

        if (tracking == null)
            return NotFound();

        return Ok(new
        {
            tracking.TrackingNumber,
            tracking.CurrentLatitude,
            tracking.CurrentLongitude,
            tracking.CurrentLocation,
            tracking.EstimatedDeliveryDate,
            tracking.LastUpdatedAt,
            OrderStatus = tracking.Order.Status.ToString(),
            Events = tracking.DeliveryEvents
                .OrderBy(e => e.EventDate)
                .Select(e => new
                {
                    e.EventDescription,
                    e.Location,
                    e.Latitude,
                    e.Longitude,
                    e.EventDate
                })
        });
    }
}

