using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;
using prob.var.Server.Models;

namespace prob.var.Server.Controllers;

[ApiController]
[Route("api/[controller]")]
public class InfoController : ControllerBase
{
    private readonly ApplicationDbContext _context;

    public InfoController(ApplicationDbContext context)
    {
        _context = context;
    }

    // Команда
    [HttpGet("team")]
    public async Task<ActionResult<IEnumerable<TeamMember>>> GetTeam()
    {
        var team = await _context.TeamMembers
            .Where(t => t.IsActive)
            .OrderBy(t => t.OrderIndex)
            .ThenBy(t => t.Name)
            .ToListAsync();
        
        return Ok(team);
    }

    [HttpGet("team/{id}")]
    public async Task<ActionResult<TeamMember>> GetTeamMember(int id)
    {
        var member = await _context.TeamMembers.FindAsync(id);
        
        if (member == null || !member.IsActive)
        {
            return NotFound();
        }

        return Ok(member);
    }

    // Сертификаты качества
    [HttpGet("certificates")]
    public async Task<ActionResult<IEnumerable<QualityCertificate>>> GetCertificates()
    {
        var certificates = await _context.QualityCertificates
            .Where(c => c.IsActive)
            .OrderBy(c => c.OrderIndex)
            .ThenByDescending(c => c.IssueDate)
            .ToListAsync();
        
        return Ok(certificates);
    }

    [HttpGet("certificates/{id}")]
    public async Task<ActionResult<QualityCertificate>> GetCertificate(int id)
    {
        var certificate = await _context.QualityCertificates.FindAsync(id);
        
        if (certificate == null || !certificate.IsActive)
        {
            return NotFound();
        }

        return Ok(certificate);
    }

    // Вакансии
    [HttpGet("careers")]
    public async Task<ActionResult<IEnumerable<Career>>> GetCareers()
    {
        var careers = await _context.Careers
            .Where(c => c.IsActive)
            .OrderByDescending(c => c.CreatedAt)
            .ToListAsync();
        
        return Ok(careers);
    }

    [HttpGet("careers/{id}")]
    public async Task<ActionResult<Career>> GetCareer(int id)
    {
        var career = await _context.Careers.FindAsync(id);
        
        if (career == null || !career.IsActive)
        {
            return NotFound();
        }

        return Ok(career);
    }

    // Сотрудничество
    [HttpGet("partnerships")]
    public async Task<ActionResult<IEnumerable<Partnership>>> GetPartnerships()
    {
        var partnerships = await _context.Partnerships
            .Where(p => p.IsActive)
            .OrderBy(p => p.OrderIndex)
            .ThenByDescending(p => p.CreatedAt)
            .ToListAsync();
        
        return Ok(partnerships);
    }

    [HttpGet("partnerships/{id}")]
    public async Task<ActionResult<Partnership>> GetPartnership(int id)
    {
        var partnership = await _context.Partnerships.FindAsync(id);
        
        if (partnership == null || !partnership.IsActive)
        {
            return NotFound();
        }

        return Ok(partnership);
    }
}
