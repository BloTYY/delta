using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public enum PromotionType
{
    ProductOfMonth,      // Товар месяца
    SuperDiscount,       // Супер-скидка
    Accumulative,        // Накопительная акция
    Seasonal,           // Сезонная акция
    SpecialOffer        // Специальное предложение
}

public class Promotion
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(2000)]
    public string? Description { get; set; }
    
    public PromotionType Type { get; set; }
    
    public int? ProductId { get; set; }
    
    [Column(TypeName = "decimal(5,2)")]
    public decimal? DiscountPercent { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? DiscountAmount { get; set; }
    
    public DateTime StartDate { get; set; }
    
    public DateTime EndDate { get; set; }
    
    [MaxLength(500)]
    public string? ImageUrl { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public int? MinPurchaseAmount { get; set; } // Минимальная сумма покупки для накопительных акций
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual Product? Product { get; set; }
}
