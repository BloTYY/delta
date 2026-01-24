using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public enum ReportType
{
    Sales,
    Traffic,
    Conversion,
    Financial,
    Gamification,
    Ugc,
    Logistics
}

public enum ReportPeriod
{
    Daily,
    Weekly,
    Monthly
}

public class Report
{
    public int Id { get; set; }
    
    public ReportType ReportType { get; set; }
    
    public ReportPeriod Period { get; set; }
    
    public DateTime ReportDate { get; set; }
    
    [MaxLength(500)]
    public string? DataJson { get; set; }
    
    [MaxLength(500)]
    public string? PdfUrl { get; set; }
    
    [MaxLength(500)]
    public string? ExcelUrl { get; set; }
    
    public DateTime GeneratedAt { get; set; } = DateTime.UtcNow;
}

public class ReportSubscription
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Email { get; set; } = string.Empty;
    
    public ReportType ReportType { get; set; }
    
    public ReportPeriod Period { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

