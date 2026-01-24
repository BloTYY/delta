using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public class UgcPost
{
    public int Id { get; set; }
    
    [Required]
    public string UserId { get; set; } = string.Empty;
    
    public int? ProductId { get; set; }
    
    [MaxLength(500)]
    public string? Caption { get; set; }
    
    [Required]
    [MaxLength(500)]
    public string ImageUrl { get; set; } = string.Empty;
    
    public int LikesCount { get; set; } = 0;
    
    public int CommentsCount { get; set; } = 0;
    
    public bool IsApproved { get; set; } = false;
    
    public bool IsContestEntry { get; set; } = false;
    
    public int? ContestId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual User User { get; set; } = null!;
    public virtual Product? Product { get; set; }
    public virtual Contest? Contest { get; set; }
    public virtual ICollection<UgcLike> Likes { get; set; } = new List<UgcLike>();
    public virtual ICollection<UgcComment> Comments { get; set; } = new List<UgcComment>();
    public virtual ICollection<UgcTag> Tags { get; set; } = new List<UgcTag>();
}

public class UgcLike
{
    public int Id { get; set; }
    
    [Required]
    public string UserId { get; set; } = string.Empty;
    
    public int PostId { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual User User { get; set; } = null!;
    public virtual UgcPost Post { get; set; } = null!;
}

public class UgcComment
{
    public int Id { get; set; }
    
    [Required]
    public string UserId { get; set; } = string.Empty;
    
    public int PostId { get; set; }
    
    [Required]
    [MaxLength(1000)]
    public string Text { get; set; } = string.Empty;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual User User { get; set; } = null!;
    public virtual UgcPost Post { get; set; } = null!;
}

public class UgcTag
{
    public int Id { get; set; }
    
    public int PostId { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string TagName { get; set; } = string.Empty;
    
    // Навигационные свойства
    public virtual UgcPost Post { get; set; } = null!;
}

public class Contest
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(2000)]
    public string? Description { get; set; }
    
    public DateTime StartDate { get; set; }
    
    public DateTime EndDate { get; set; }
    
    [MaxLength(500)]
    public string? PrizeDescription { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual ICollection<UgcPost> Entries { get; set; } = new List<UgcPost>();
}

