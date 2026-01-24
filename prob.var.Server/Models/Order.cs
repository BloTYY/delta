using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public enum OrderStatus
{
    Pending,
    Confirmed,
    Processing,
    Shipped,
    InTransit,
    Delivered,
    Cancelled
}

public enum PaymentStatus
{
    Pending,
    Paid,
    Failed,
    Refunded
}

public class Order
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(50)]
    public string OrderNumber { get; set; } = string.Empty;
    
    [Required]
    public string UserId { get; set; } = string.Empty;
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal TotalAmount { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? DiscountAmount { get; set; }
    
    public OrderStatus Status { get; set; } = OrderStatus.Pending;
    
    public PaymentStatus PaymentStatus { get; set; } = PaymentStatus.Pending;
    
    [MaxLength(200)]
    public string? DeliveryAddress { get; set; }
    
    [MaxLength(100)]
    public string? DeliveryCity { get; set; }
    
    [MaxLength(20)]
    public string? DeliveryPostalCode { get; set; }
    
    [MaxLength(50)]
    public string? TrackingNumber { get; set; }
    
    [MaxLength(50)]
    public string? PaymentMethod { get; set; } // card, wallet, installment, other
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime? ShippedAt { get; set; }
    
    public DateTime? DeliveredAt { get; set; }
    
    // Навигационные свойства
    public virtual User User { get; set; } = null!;
    public virtual ICollection<OrderItem> OrderItems { get; set; } = new List<OrderItem>();
    public virtual DeliveryTracking? DeliveryTracking { get; set; }
}

