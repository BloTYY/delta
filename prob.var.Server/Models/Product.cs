using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public class Product
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(1000)]
    public string? Description { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal Price { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? DiscountPrice { get; set; }
    
    public int StockQuantity { get; set; }
    
    [MaxLength(50)]
    public string? Category { get; set; }
    
    [MaxLength(50)]
    public string? FishType { get; set; }
    
    [MaxLength(50)]
    public string? Origin { get; set; }
    
    public bool IsAvailable { get; set; } = true;
    
    public bool IsExclusive { get; set; } = false;
    
    public bool IsProductOfMonth { get; set; } = false; // Товар месяца
    
    public bool IsSuperDiscount { get; set; } = false; // Супер-скидка
    
    [MaxLength(500)]
    public string? ImageUrl { get; set; }
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public virtual ICollection<UgcPost> UgcPosts { get; set; } = new List<UgcPost>();
    public virtual ICollection<Promotion> Promotions { get; set; } = new List<Promotion>();
}

