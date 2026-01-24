using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public class DeliveryTracking
{
    public int Id { get; set; }
    
    public int OrderId { get; set; }
    
    [MaxLength(50)]
    public string? TrackingNumber { get; set; }
    
    [Column(TypeName = "decimal(10,7)")]
    public decimal? CurrentLatitude { get; set; }
    
    [Column(TypeName = "decimal(10,7)")]
    public decimal? CurrentLongitude { get; set; }
    
    [MaxLength(200)]
    public string? CurrentLocation { get; set; }
    
    public DateTime? EstimatedDeliveryDate { get; set; }
    
    public DateTime LastUpdatedAt { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual Order Order { get; set; } = null!;
    public virtual ICollection<DeliveryEvent> DeliveryEvents { get; set; } = new List<DeliveryEvent>();
}

public class DeliveryEvent
{
    public int Id { get; set; }
    
    public int DeliveryTrackingId { get; set; }
    
    [MaxLength(200)]
    public string EventDescription { get; set; } = string.Empty;
    
    [Column(TypeName = "decimal(10,7)")]
    public decimal? Latitude { get; set; }
    
    [Column(TypeName = "decimal(10,7)")]
    public decimal? Longitude { get; set; }
    
    [MaxLength(200)]
    public string? Location { get; set; }
    
    public DateTime EventDate { get; set; } = DateTime.UtcNow;
    
    // Навигационные свойства
    public virtual DeliveryTracking DeliveryTracking { get; set; } = null!;
}

