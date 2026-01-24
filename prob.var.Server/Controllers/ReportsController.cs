using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;
using prob.var.Server.Models;
using System.Security.Claims;

namespace prob.var.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ReportsController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public ReportsController(ApplicationDbContext context)
    {
        _context = context;
    }

    [HttpGet("dashboard")]
    public async Task<ActionResult<object>> GetDashboardMetrics(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddDays(-30);
        var end = endDate ?? DateTime.UtcNow;

        var orders = await _context.Orders
            .Where(o => o.CreatedAt >= start && o.CreatedAt <= end)
            .ToListAsync();

        var totalRevenue = orders
            .Where(o => o.PaymentStatus == PaymentStatus.Paid)
            .Sum(o => o.TotalAmount);

        var totalOrders = orders.Count;
        var completedOrders = orders.Count(o => o.Status == OrderStatus.Delivered);
        var averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

        var topProducts = await _context.OrderItems
            .Where(oi => oi.Order.CreatedAt >= start && oi.Order.CreatedAt <= end)
            .GroupBy(oi => oi.ProductId)
            .Select(g => new
            {
                ProductId = g.Key,
                TotalSold = g.Sum(oi => oi.Quantity),
                Revenue = g.Sum(oi => oi.TotalPrice)
            })
            .OrderByDescending(x => x.TotalSold)
            .Take(10)
            .Join(_context.Products,
                x => x.ProductId,
                p => p.Id,
                (x, p) => new
                {
                    p.Id,
                    p.Name,
                    x.TotalSold,
                    x.Revenue
                })
            .ToListAsync();

        var userProgress = await _context.UserProgresses
            .OrderByDescending(up => up.TotalPoints)
            .Take(10)
            .Join(_context.Users,
                up => up.UserId,
                u => u.Id,
                (up, u) => new
                {
                    u.Id,
                    u.FirstName,
                    u.LastName,
                    u.Email,
                    up.TotalPoints,
                    up.OrdersCount,
                    up.CurrentLevel
                })
            .ToListAsync();

        var ugcStats = new
        {
            TotalPosts = await _context.UgcPosts.CountAsync(p => p.CreatedAt >= start && p.CreatedAt <= end),
            ApprovedPosts = await _context.UgcPosts.CountAsync(p => p.IsApproved && p.CreatedAt >= start && p.CreatedAt <= end),
            TotalLikes = await _context.UgcLikes.CountAsync(l => l.CreatedAt >= start && l.CreatedAt <= end),
            TotalComments = await _context.UgcComments.CountAsync(c => c.CreatedAt >= start && c.CreatedAt <= end)
        };

        var deliveryStats = await _context.DeliveryTrackings
            .Where(dt => dt.Order.CreatedAt >= start && dt.Order.CreatedAt <= end)
            .GroupBy(dt => dt.Order.Status)
            .Select(g => new
            {
                Status = g.Key.ToString(),
                Count = g.Count()
            })
            .ToListAsync();

        return Ok(new
        {
            Sales = new
            {
                TotalRevenue = totalRevenue,
                TotalOrders = totalOrders,
                CompletedOrders = completedOrders,
                AverageOrderValue = averageOrderValue,
                ConversionRate = totalOrders > 0 ? (double)completedOrders / totalOrders * 100 : 0
            },
            TopProducts = topProducts,
            TopUsers = userProgress,
            UgcStats = ugcStats,
            DeliveryStats = deliveryStats,
            Period = new { Start = start, End = end }
        });
    }

    [HttpGet("sales")]
    public async Task<ActionResult<object>> GetSalesReport(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddDays(-30);
        var end = endDate ?? DateTime.UtcNow;

        var orders = await _context.Orders
            .Where(o => o.CreatedAt >= start && o.CreatedAt <= end)
            .Include(o => o.OrderItems)
                .ThenInclude(oi => oi.Product)
            .ToListAsync();

        var dailySales = orders
            .GroupBy(o => o.CreatedAt.Date)
            .Select(g => new
            {
                Date = g.Key,
                OrdersCount = g.Count(),
                Revenue = g.Where(o => o.PaymentStatus == PaymentStatus.Paid).Sum(o => o.TotalAmount)
            })
            .OrderBy(x => x.Date)
            .ToList();

        return Ok(new
        {
            DailySales = dailySales,
            TotalRevenue = dailySales.Sum(x => x.Revenue),
            TotalOrders = dailySales.Sum(x => x.OrdersCount)
        });
    }

    [HttpGet("gamification")]
    public async Task<ActionResult<object>> GetGamificationReport()
    {
        var topUsers = await _context.UserProgresses
            .OrderByDescending(up => up.TotalPoints)
            .Take(10)
            .Join(_context.Users,
                up => up.UserId,
                u => u.Id,
                (up, u) => new
                {
                    u.Id,
                    u.FirstName,
                    u.LastName,
                    u.Email,
                    up.TotalPoints,
                    up.CurrentLevel,
                    up.OrdersCount,
                    up.TotalSpent
                })
            .ToListAsync();

        var achievementsStats = await _context.Achievements
            .Select(a => new
            {
                a.Id,
                a.Name,
                UnlockedCount = a.UserAchievements.Count
            })
            .OrderByDescending(x => x.UnlockedCount)
            .ToListAsync();

        return Ok(new
        {
            TopUsers = topUsers,
            AchievementsStats = achievementsStats
        });
    }

    [HttpGet("ugc")]
    public async Task<ActionResult<object>> GetUgcReport(
        [FromQuery] DateTime? startDate = null,
        [FromQuery] DateTime? endDate = null)
    {
        var start = startDate ?? DateTime.UtcNow.AddDays(-30);
        var end = endDate ?? DateTime.UtcNow;

        var popularPosts = await _context.UgcPosts
            .Where(p => p.CreatedAt >= start && p.CreatedAt <= end && p.IsApproved)
            .OrderByDescending(p => p.LikesCount)
            .Take(10)
            .Include(p => p.User)
            .Include(p => p.Product)
            .Select(p => new
            {
                p.Id,
                p.ImageUrl,
                p.LikesCount,
                p.CommentsCount,
                p.CreatedAt,
                User = new { p.User.FirstName, p.User.LastName },
                Product = p.Product != null ? new { p.Product.Name } : null
            })
            .ToListAsync();

        var engagementRate = await _context.UgcPosts
            .Where(p => p.CreatedAt >= start && p.CreatedAt <= end)
            .Select(p => new
            {
                p.LikesCount,
                p.CommentsCount
            })
            .ToListAsync();

        var avgLikes = engagementRate.Any() ? engagementRate.Average(p => p.LikesCount) : 0;
        var avgComments = engagementRate.Any() ? engagementRate.Average(p => p.CommentsCount) : 0;

        return Ok(new
        {
            PopularPosts = popularPosts,
            AverageLikes = avgLikes,
            AverageComments = avgComments,
            TotalPosts = engagementRate.Count
        });
    }
}

