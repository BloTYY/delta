using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace prob.var.Server.Models;

public class TeamMember
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string? Position { get; set; }
    
    [MaxLength(1000)]
    public string? Bio { get; set; }
    
    [MaxLength(500)]
    public string? PhotoUrl { get; set; }
    
    [MaxLength(200)]
    public string? Email { get; set; }
    
    public int OrderIndex { get; set; } = 0; // Для сортировки
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class QualityCertificate
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(1000)]
    public string? Description { get; set; }
    
    [MaxLength(500)]
    public string? ImageUrl { get; set; }
    
    [MaxLength(500)]
    public string? DocumentUrl { get; set; } // PDF файл
    
    public DateTime? IssueDate { get; set; }
    
    public DateTime? ExpiryDate { get; set; }
    
    [MaxLength(100)]
    public string? Issuer { get; set; } // Орган, выдавший сертификат
    
    public int OrderIndex { get; set; } = 0;
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class Career
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string? Department { get; set; }
    
    [MaxLength(2000)]
    public string? Description { get; set; }
    
    [MaxLength(2000)]
    public string? Requirements { get; set; }
    
    [MaxLength(2000)]
    public string? Responsibilities { get; set; }
    
    [MaxLength(100)]
    public string? Location { get; set; }
    
    [MaxLength(100)]
    public string? EmploymentType { get; set; } // Полная занятость, частичная и т.д.
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? SalaryFrom { get; set; }
    
    [Column(TypeName = "decimal(18,2)")]
    public decimal? SalaryTo { get; set; }
    
    public DateTime? ApplicationDeadline { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

public class Partnership
{
    public int Id { get; set; }
    
    [Required]
    [MaxLength(200)]
    public string Title { get; set; } = string.Empty;
    
    [MaxLength(100)]
    public string? Type { get; set; } // Опт, Дистрибьюторство, Франчайзинг
    
    [MaxLength(2000)]
    public string? Description { get; set; }
    
    [MaxLength(2000)]
    public string? Benefits { get; set; }
    
    [MaxLength(2000)]
    public string? Requirements { get; set; }
    
    [MaxLength(200)]
    public string? ContactEmail { get; set; }
    
    [MaxLength(50)]
    public string? ContactPhone { get; set; }
    
    public bool IsActive { get; set; } = true;
    
    public int OrderIndex { get; set; } = 0;
    
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}
