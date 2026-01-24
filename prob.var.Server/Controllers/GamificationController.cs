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
public class GamificationController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<User> _userManager;

    public GamificationController(ApplicationDbContext context, UserManager<User> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet("progress")]
    public async Task<ActionResult<object>> GetUserProgress()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var progress = await _context.UserProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (progress == null)
        {
            progress = new UserProgress { UserId = userId };
            _context.UserProgresses.Add(progress);
            await _context.SaveChangesAsync();
        }

        return Ok(new
        {
            progress.TotalPoints,
            progress.CurrentLevel,
            progress.PointsToNextLevel,
            progress.OrdersCount,
            progress.TotalSpent,
            ProgressPercent = progress.PointsToNextLevel > 0 
                ? (double)progress.TotalPoints / progress.PointsToNextLevel * 100 
                : 0
        });
    }

    [HttpGet("achievements")]
    public async Task<ActionResult<IEnumerable<object>>> GetUserAchievements()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var achievements = await _context.UserAchievements
            .Where(ua => ua.UserId == userId)
            .Include(ua => ua.Achievement)
            .OrderByDescending(ua => ua.UnlockedAt)
            .Select(ua => new
            {
                ua.Achievement.Id,
                ua.Achievement.Name,
                ua.Achievement.Description,
                ua.Achievement.BadgeImageUrl,
                ua.Achievement.Category,
                ua.UnlockedAt
            })
            .ToListAsync();

        return Ok(achievements);
    }

    [HttpGet("achievements/available")]
    public async Task<ActionResult<IEnumerable<object>>> GetAvailableAchievements()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var userAchievementIds = await _context.UserAchievements
            .Where(ua => ua.UserId == userId)
            .Select(ua => ua.AchievementId)
            .ToListAsync();

        var achievements = await _context.Achievements
            .Where(a => a.IsActive && !userAchievementIds.Contains(a.Id))
            .Select(a => new
            {
                a.Id,
                a.Name,
                a.Description,
                a.BadgeImageUrl,
                a.Category,
                a.PointsRequired
            })
            .ToListAsync();

        return Ok(achievements);
    }

    [HttpGet("rewards")]
    public async Task<ActionResult<IEnumerable<object>>> GetRewards()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var progress = await _context.UserProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId);

        var userPoints = progress?.TotalPoints ?? 0;

        var rewards = await _context.Rewards
            .Where(r => r.IsActive)
            .Select(r => new
            {
                r.Id,
                r.Name,
                r.Description,
                r.RewardType,
                r.DiscountPercent,
                r.ProductId,
                r.PointsRequired,
                CanAfford = userPoints >= r.PointsRequired
            })
            .OrderBy(r => r.PointsRequired)
            .ToListAsync();

        return Ok(rewards);
    }

    [HttpPost("check-achievements")]
    public async Task<IActionResult> CheckAndUnlockAchievements()
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var progress = await _context.UserProgresses
            .FirstOrDefaultAsync(p => p.UserId == userId);

        if (progress == null)
            return Ok(new { unlocked = Array.Empty<object>() });

        var userAchievementIds = await _context.UserAchievements
            .Where(ua => ua.UserId == userId)
            .Select(ua => ua.AchievementId)
            .ToListAsync();

        var newAchievements = await _context.Achievements
            .Where(a => a.IsActive && 
                       !userAchievementIds.Contains(a.Id) && 
                       progress.TotalPoints >= a.PointsRequired)
            .ToListAsync();

        var unlocked = new List<object>();

        foreach (var achievement in newAchievements)
        {
            var userAchievement = new UserAchievement
            {
                UserId = userId,
                AchievementId = achievement.Id,
                UnlockedAt = DateTime.UtcNow
            };
            _context.UserAchievements.Add(userAchievement);

            unlocked.Add(new
            {
                achievement.Id,
                achievement.Name,
                achievement.Description,
                achievement.BadgeImageUrl
            });
        }

        if (unlocked.Any())
        {
            await _context.SaveChangesAsync();
        }

        return Ok(new { unlocked });
    }
}

