using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;
using prob.var.Server.Models;

namespace prob.var.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PromotionsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public PromotionsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<Promotion>>> GetPromotions([FromQuery] bool activeOnly = true)
    {
        var query = _context.Promotions.Include(p => p.Product).AsQueryable();
        
        if (activeOnly)
        {
            var now = DateTime.UtcNow;
            query = query.Where(p => p.IsActive && p.StartDate <= now && p.EndDate >= now);
        }
        
        var promotions = await query.OrderByDescending(p => p.CreatedAt).ToListAsync();
        return Ok(promotions);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<Promotion>> GetPromotion(int id)
    {
        var promotion = await _context.Promotions
            .Include(p => p.Product)
            .FirstOrDefaultAsync(p => p.Id == id);

        if (promotion == null)
        {
            return NotFound();
        }

        return Ok(promotion);
    }

    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<Promotion>>> GetActivePromotions()
    {
        var now = DateTime.UtcNow;
        var promotions = await _context.Promotions
            .Include(p => p.Product)
            .Where(p => p.IsActive && p.StartDate <= now && p.EndDate >= now)
            .OrderByDescending(p => p.CreatedAt)
            .ToListAsync();
        
        return Ok(promotions);
    }

    [HttpGet("product-of-month")]
    public async Task<ActionResult<Promotion>> GetProductOfMonth()
    {
        var now = DateTime.UtcNow;
        var promotion = await _context.Promotions
            .Include(p => p.Product)
            .Where(p => p.IsActive && 
                       p.Type == PromotionType.ProductOfMonth && 
                       p.StartDate <= now && 
                       p.EndDate >= now)
            .OrderByDescending(p => p.CreatedAt)
            .FirstOrDefaultAsync();

        if (promotion == null)
        {
            return NotFound();
        }

        return Ok(promotion);
    }

    [HttpGet("super-discounts")]
    public async Task<ActionResult<IEnumerable<Promotion>>> GetSuperDiscounts()
    {
        var now = DateTime.UtcNow;
        var promotions = await _context.Promotions
            .Include(p => p.Product)
            .Where(p => p.IsActive && 
                       p.Type == PromotionType.SuperDiscount && 
                       p.StartDate <= now && 
                       p.EndDate >= now)
            .OrderByDescending(p => p.DiscountPercent ?? p.DiscountAmount ?? 0)
            .ToListAsync();
        
        return Ok(promotions);
    }
}
