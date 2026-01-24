using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;
using prob.var.Server.Models;
using System.Security.Claims;

namespace prob.var.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class OrdersController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<User> _userManager;

    public OrdersController(ApplicationDbContext context, UserManager<User> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpPost]
    public async Task<ActionResult<object>> CreateOrder([FromBody] CreateOrderModel model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var user = await _userManager.FindByIdAsync(userId);
        if (user == null)
            return Unauthorized();

        using var transaction = await _context.Database.BeginTransactionAsync();
        try
        {
            var orderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-{Guid.NewGuid().ToString().Substring(0, 8).ToUpper()}";
            var order = new Order
            {
                OrderNumber = orderNumber,
                UserId = userId,
                DeliveryAddress = model.DeliveryAddress,
                DeliveryCity = model.DeliveryCity,
                DeliveryPostalCode = model.DeliveryPostalCode,
                PaymentMethod = model.PaymentMethod ?? "card",
                Status = OrderStatus.Pending,
                PaymentStatus = PaymentStatus.Pending,
                CreatedAt = DateTime.UtcNow
            };

            decimal totalAmount = 0;

            foreach (var item in model.Items)
            {
                var product = await _context.Products.FindAsync(item.ProductId);
                if (product == null || !product.IsAvailable || product.StockQuantity < item.Quantity)
                    return BadRequest(new { message = $"Product {item.ProductId} is not available or out of stock" });

                var unitPrice = product.DiscountPrice ?? product.Price;
                var itemTotal = unitPrice * item.Quantity;

                order.OrderItems.Add(new OrderItem
                {
                    ProductId = item.ProductId,
                    Quantity = item.Quantity,
                    UnitPrice = unitPrice,
                    TotalPrice = itemTotal
                });

                totalAmount += itemTotal;
                product.StockQuantity -= item.Quantity;
            }

            order.TotalAmount = totalAmount;
            _context.Orders.Add(order);
            await _context.SaveChangesAsync();

            // Создаем отслеживание доставки
            var tracking = new DeliveryTracking
            {
                OrderId = order.Id,
                TrackingNumber = $"TRK-{order.Id}-{DateTime.UtcNow:yyyyMMdd}",
                LastUpdatedAt = DateTime.UtcNow
            };
            _context.DeliveryTrackings.Add(tracking);
            await _context.SaveChangesAsync();

            await transaction.CommitAsync();

            return Ok(new { orderId = order.Id, orderNumber = order.OrderNumber, totalAmount });
        }
        catch
        {
            await transaction.RollbackAsync();
            throw;
        }
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<object>>> GetUserOrders()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var orders = await _context.Orders
            .Where(o => o.UserId == userId)
            .OrderByDescending(o => o.CreatedAt)
            .Select(o => new
            {
                o.Id,
                o.OrderNumber,
                o.TotalAmount,
                o.DiscountAmount,
                o.Status,
                o.PaymentStatus,
                o.CreatedAt,
                o.ShippedAt,
                o.DeliveredAt,
                o.TrackingNumber,
                ItemsCount = o.OrderItems.Count
            })
            .ToListAsync();

        return Ok(orders);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<object>> GetOrder(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var order = await _context.Orders
            .Where(o => o.Id == id && o.UserId == userId)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .Include(o => o.DeliveryTracking)
                .ThenInclude(dt => dt!.DeliveryEvents)
            .Select(o => new
            {
                o.Id,
                o.OrderNumber,
                o.TotalAmount,
                o.DiscountAmount,
                o.Status,
                o.PaymentStatus,
                o.DeliveryAddress,
                o.DeliveryCity,
                o.DeliveryPostalCode,
                o.TrackingNumber,
                o.CreatedAt,
                o.ShippedAt,
                o.DeliveredAt,
                Items = o.OrderItems.Select(oi => new
                {
                    oi.Id,
                    oi.Quantity,
                    oi.UnitPrice,
                    oi.TotalPrice,
                    Product = new
                    {
                        oi.Product.Id,
                        oi.Product.Name,
                        oi.Product.ImageUrl
                    }
                }),
                Tracking = o.DeliveryTracking != null ? new
                {
                    o.DeliveryTracking.TrackingNumber,
                    o.DeliveryTracking.CurrentLatitude,
                    o.DeliveryTracking.CurrentLongitude,
                    o.DeliveryTracking.CurrentLocation,
                    o.DeliveryTracking.EstimatedDeliveryDate,
                    o.DeliveryTracking.LastUpdatedAt,
                    Events = o.DeliveryTracking.DeliveryEvents.OrderBy(e => e.EventDate).Select(e => new
                    {
                        e.EventDescription,
                        e.Location,
                        e.Latitude,
                        e.Longitude,
                        e.EventDate
                    })
                } : null
            })
            .FirstOrDefaultAsync();

        if (order == null)
            return NotFound();

        return Ok(order);
    }

    [HttpPost("{id}/payment")]
    public async Task<IActionResult> ProcessPayment(int id, [FromBody] PaymentModel model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var order = await _context.Orders
            .FirstOrDefaultAsync(o => o.Id == id && o.UserId == userId);

        if (order == null)
            return NotFound();

        if (order.PaymentStatus == PaymentStatus.Paid)
            return BadRequest(new { message = "Order already paid" });

        // Здесь должна быть интеграция с платежной системой
        // Для демо просто меняем статус
        order.PaymentStatus = PaymentStatus.Paid;
        order.Status = OrderStatus.Confirmed;
        await _context.SaveChangesAsync();

        return Ok(new { message = "Payment processed successfully" });
    }
}

public class CreateOrderModel
{
    public string? DeliveryAddress { get; set; }
    public string? DeliveryCity { get; set; }
    public string? DeliveryPostalCode { get; set; }
    public string? PaymentMethod { get; set; } // card, wallet, installment, other
    public List<OrderItemModel> Items { get; set; } = new();
}

public class OrderItemModel
{
    public int ProductId { get; set; }
    public int Quantity { get; set; }
}

public class PaymentModel
{
    public string PaymentMethod { get; set; } = string.Empty;
    public string? CardNumber { get; set; }
}

