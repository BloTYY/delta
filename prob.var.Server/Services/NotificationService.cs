using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace prob.var.Server.Services;

public interface INotificationService
{
    Task SendEmailAsync(string to, string subject, string body);
    Task SendSmsAsync(string phoneNumber, string message);
}

public class NotificationService : INotificationService
{
    private readonly IConfiguration _configuration;
    private readonly ILogger<NotificationService> _logger;

    public NotificationService(IConfiguration configuration, ILogger<NotificationService> logger)
    {
        _configuration = configuration;
        _logger = logger;
    }

    public async Task SendEmailAsync(string to, string subject, string body)
    {
        try
        {
            var emailSettings = _configuration.GetSection("EmailSettings");
            var smtpServer = emailSettings["SmtpServer"];
            var smtpPort = int.Parse(emailSettings["SmtpPort"] ?? "587");
            var senderEmail = emailSettings["SenderEmail"];
            var senderName = emailSettings["SenderName"];

            var message = new MimeMessage();
            message.From.Add(new MailboxAddress(senderName, senderEmail));
            message.To.Add(new MailboxAddress("", to));
            message.Subject = subject;
            message.Body = new TextPart("html") { Text = body };

            using var client = new SmtpClient();
            await client.ConnectAsync(smtpServer, smtpPort, SecureSocketOptions.StartTls);
            // В продакшене здесь должна быть аутентификация
            // await client.AuthenticateAsync(emailSettings["Username"], emailSettings["Password"]);
            await client.SendAsync(message);
            await client.DisconnectAsync(true);

            _logger.LogInformation($"Email sent to {to}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send email to {to}");
            // В продакшене можно добавить очередь для повторных попыток
        }
    }

    public async Task SendSmsAsync(string phoneNumber, string message)
    {
        try
        {
            var smsSettings = _configuration.GetSection("SmsSettings");
            var provider = smsSettings["Provider"];
            var apiKey = smsSettings["ApiKey"];

            // Здесь должна быть интеграция с SMS-провайдером (SMS.ru, Twilio и т.д.)
            // Для демо просто логируем
            _logger.LogInformation($"SMS to {phoneNumber}: {message}");

            // Пример интеграции с SMS.ru:
            // using var httpClient = new HttpClient();
            // var response = await httpClient.GetAsync(
            //     $"https://sms.ru/sms/send?api_id={apiKey}&to={phoneNumber}&msg={message}");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, $"Failed to send SMS to {phoneNumber}");
        }
    }
}

