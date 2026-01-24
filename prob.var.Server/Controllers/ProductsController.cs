using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;

namespace prob.var.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ProductsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ProductsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet]
    public async Task<ActionResult<IEnumerable<object>>> GetProducts(
        [FromQuery] string? category = null,
        [FromQuery] string? fishType = null,
        [FromQuery] string? search = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _context.Products.Where(p => p.IsAvailable);

        if (!string.IsNullOrEmpty(category))
            query = query.Where(p => p.Category == category);

        if (!string.IsNullOrEmpty(fishType))
            query = query.Where(p => p.FishType == fishType);

        if (!string.IsNullOrEmpty(search))
            query = query.Where(p => p.Name.Contains(search) || (p.Description != null && p.Description.Contains(search)));

        var totalCount = await query.CountAsync();
        var products = await query
            .OrderBy(p => p.Name)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Description,
                p.Price,
                p.DiscountPrice,
                p.Category,
                p.FishType,
                p.Origin,
                p.ImageUrl,
                p.StockQuantity,
                p.IsExclusive
            })
            .ToListAsync();

        return Ok(new { products, totalCount, page, pageSize });
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<object>> GetProduct(int id)
    {
        var product = await _context.Products
            .Where(p => p.Id == id && p.IsAvailable)
            .Select(p => new
            {
                p.Id,
                p.Name,
                p.Description,
                p.Price,
                p.DiscountPrice,
                p.Category,
                p.FishType,
                p.Origin,
                p.ImageUrl,
                p.StockQuantity,
                p.IsExclusive
            })
            .FirstOrDefaultAsync();

        if (product == null)
            return NotFound();

        return Ok(product);
    }

    [HttpGet("categories")]
    public async Task<ActionResult<IEnumerable<string>>> GetCategories()
    {
        var categories = await _context.Products
            .Where(p => p.IsAvailable && p.Category != null)
            .Select(p => p.Category!)
            .Distinct()
            .OrderBy(c => c)
            .ToListAsync();

        return Ok(categories);
    }

    [HttpGet("fish-types")]
    public async Task<ActionResult<IEnumerable<string>>> GetFishTypes()
    {
        var fishTypes = await _context.Products
            .Where(p => p.IsAvailable && p.FishType != null)
            .Select(p => p.FishType!)
            .Distinct()
            .OrderBy(f => f)
            .ToListAsync();

        return Ok(fishTypes);
    }
}

