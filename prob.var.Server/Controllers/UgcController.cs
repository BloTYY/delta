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
public class UgcController : ControllerBase
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<User> _userManager;

    public UgcController(ApplicationDbContext context, UserManager<User> userManager)
    {
        _context = context;
        _userManager = userManager;
    }

    [HttpGet("posts")]
    public async Task<ActionResult<IEnumerable<object>>> GetPosts(
        [FromQuery] int? productId = null,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = 20)
    {
        var query = _context.UgcPosts
            .Where(p => p.IsApproved);

        if (productId.HasValue)
            query = query.Where(p => p.ProductId == productId);

        var posts = await query
            .Include(p => p.User)
            .Include(p => p.Product)
            .OrderByDescending(p => p.CreatedAt)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(p => new
            {
                p.Id,
                p.Caption,
                p.ImageUrl,
                p.LikesCount,
                p.CommentsCount,
                p.CreatedAt,
                User = new { p.User.Id, p.User.FirstName, p.User.LastName },
                Product = p.Product != null ? new { p.Product.Id, p.Product.Name } : null,
                Tags = p.Tags.Select(t => t.TagName).ToList()
            })
            .ToListAsync();

        return Ok(posts);
    }

    [HttpGet("posts/{id}")]
    public async Task<ActionResult<object>> GetPost(int id)
    {
        var post = await _context.UgcPosts
            .Where(p => p.Id == id && p.IsApproved)
            .Include(p => p.User)
            .Include(p => p.Product)
            .Include(p => p.Comments)
                .ThenInclude(c => c.User)
            .Select(p => new
            {
                p.Id,
                p.Caption,
                p.ImageUrl,
                p.LikesCount,
                p.CommentsCount,
                p.CreatedAt,
                User = new { p.User.Id, p.User.FirstName, p.User.LastName },
                Product = p.Product != null ? new { p.Product.Id, p.Product.Name } : null,
                Tags = p.Tags.Select(t => t.TagName).ToList(),
                Comments = p.Comments.OrderBy(c => c.CreatedAt).Select(c => new
                {
                    c.Id,
                    c.Text,
                    c.CreatedAt,
                    User = new { c.User.Id, c.User.FirstName, c.User.LastName }
                })
            })
            .FirstOrDefaultAsync();

        if (post == null)
            return NotFound();

        return Ok(post);
    }

    [HttpPost("posts")]
    [Authorize]
    public async Task<ActionResult<object>> CreatePost([FromBody] CreatePostModel model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var post = new UgcPost
        {
            UserId = userId,
            ProductId = model.ProductId,
            Caption = model.Caption,
            ImageUrl = model.ImageUrl,
            IsApproved = false, // Требует модерации
            IsContestEntry = model.IsContestEntry,
            ContestId = model.ContestId,
            CreatedAt = DateTime.UtcNow
        };

        _context.UgcPosts.Add(post);
        await _context.SaveChangesAsync();

        if (model.Tags != null && model.Tags.Any())
        {
            foreach (var tagName in model.Tags)
            {
                _context.UgcTags.Add(new UgcTag
                {
                    PostId = post.Id,
                    TagName = tagName
                });
            }
            await _context.SaveChangesAsync();
        }

        return Ok(new { postId = post.Id, message = "Post created, awaiting moderation" });
    }

    [HttpPost("posts/{id}/like")]
    [Authorize]
    public async Task<IActionResult> ToggleLike(int id)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var existingLike = await _context.UgcLikes
            .FirstOrDefaultAsync(l => l.PostId == id && l.UserId == userId);

        var post = await _context.UgcPosts.FindAsync(id);
        if (post == null)
            return NotFound();

        if (existingLike != null)
        {
            _context.UgcLikes.Remove(existingLike);
            post.LikesCount--;
        }
        else
        {
            _context.UgcLikes.Add(new UgcLike
            {
                UserId = userId,
                PostId = id,
                CreatedAt = DateTime.UtcNow
            });
            post.LikesCount++;
        }

        await _context.SaveChangesAsync();
        return Ok(new { liked = existingLike == null, likesCount = post.LikesCount });
    }

    [HttpPost("posts/{id}/comments")]
    [Authorize]
    public async Task<ActionResult<object>> AddComment(int id, [FromBody] CreateCommentModel model)
    {
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
        if (userId == null)
            return Unauthorized();

        var post = await _context.UgcPosts.FindAsync(id);
        if (post == null)
            return NotFound();

        var comment = new UgcComment
        {
            UserId = userId,
            PostId = id,
            Text = model.Text,
            CreatedAt = DateTime.UtcNow
        };

        _context.UgcComments.Add(comment);
        post.CommentsCount++;
        await _context.SaveChangesAsync();

        var user = await _userManager.FindByIdAsync(userId);
        return Ok(new
        {
            comment.Id,
            comment.Text,
            comment.CreatedAt,
            User = new { user?.Id, user?.FirstName, user?.LastName }
        });
    }

    [HttpGet("contests")]
    public async Task<ActionResult<IEnumerable<object>>> GetContests()
    {
        var contests = await _context.Contests
            .Where(c => c.IsActive && c.EndDate >= DateTime.UtcNow)
            .OrderByDescending(c => c.StartDate)
            .Select(c => new
            {
                c.Id,
                c.Title,
                c.Description,
                c.StartDate,
                c.EndDate,
                c.PrizeDescription,
                EntriesCount = c.Entries.Count(e => e.IsApproved)
            })
            .ToListAsync();

        return Ok(contests);
    }
}

public class CreatePostModel
{
    public int? ProductId { get; set; }
    public string? Caption { get; set; }
    public string ImageUrl { get; set; } = string.Empty;
    public bool IsContestEntry { get; set; }
    public int? ContestId { get; set; }
    public List<string>? Tags { get; set; }
}

public class CreateCommentModel
{
    public string Text { get; set; } = string.Empty;
}

