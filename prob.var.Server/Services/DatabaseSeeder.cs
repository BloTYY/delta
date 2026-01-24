using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using prob.var.Server.Data;
using prob.var.Server.Models;

namespace prob.var.Server.Services;

public class DatabaseSeeder
{
    private readonly ApplicationDbContext _context;
    private readonly UserManager<User> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;

    public DatabaseSeeder(
        ApplicationDbContext context,
        UserManager<User> userManager,
        RoleManager<IdentityRole> roleManager)
    {
        _context = context;
        _userManager = userManager;
        _roleManager = roleManager;
    }

    public async Task SeedAsync()
    {
        // Создаем роли
        if (!await _roleManager.RoleExistsAsync("Admin"))
        {
            await _roleManager.CreateAsync(new IdentityRole("Admin"));
        }
        if (!await _roleManager.RoleExistsAsync("User"))
        {
            await _roleManager.CreateAsync(new IdentityRole("User"));
        }

        // Создаем тестового админа
        var adminEmail = "admin@delta.ru";
        var adminUser = await _userManager.FindByEmailAsync(adminEmail);
        if (adminUser == null)
        {
            adminUser = new User
            {
                UserName = adminEmail,
                Email = adminEmail,
                FirstName = "Администратор",
                LastName = "Системы",
                IsActive = true
            };
            await _userManager.CreateAsync(adminUser, "Admin123!");
            await _userManager.AddToRoleAsync(adminUser, "Admin");
        }

        // Создаем тестового пользователя
        var testEmail = "user@delta.ru";
        var testUser = await _userManager.FindByEmailAsync(testEmail);
        if (testUser == null)
        {
            testUser = new User
            {
                UserName = testEmail,
                Email = testEmail,
                FirstName = "Иван",
                LastName = "Петров",
                IsActive = true
            };
            await _userManager.CreateAsync(testUser, "User123!");
            await _userManager.AddToRoleAsync(testUser, "User");
        }

        // Создаем прогресс для пользователя
        if (!await _context.UserProgresses.AnyAsync(up => up.UserId == testUser.Id))
        {
            _context.UserProgresses.Add(new UserProgress
            {
                UserId = testUser.Id,
                TotalPoints = 150,
                CurrentLevel = 2,
                PointsToNextLevel = 200,
                OrdersCount = 3,
                TotalSpent = 5000
            });
        }

        // Создаем товары
        if (!await _context.Products.AnyAsync())
        {
            var products = new List<Product>
            {
                new Product
                {
                    Name = "Лосось атлантический свежий",
                    Description = "Свежий лосось высшего качества, выловлен в Атлантическом океане",
                    Price = 1200,
                    DiscountPrice = 999,
                    StockQuantity = 50,
                    Category = "Рыба свежая",
                    FishType = "Лосось",
                    Origin = "Норвегия",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Лосось"
                },
                new Product
                {
                    Name = "Форель радужная",
                    Description = "Свежая форель, идеальна для запекания и жарки",
                    Price = 800,
                    StockQuantity = 30,
                    Category = "Рыба свежая",
                    FishType = "Форель",
                    Origin = "Россия",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Форель"
                },
                new Product
                {
                    Name = "Семга слабосоленая",
                    Description = "Нежная слабосоленая семга, нарезанная ломтиками",
                    Price = 1500,
                    StockQuantity = 25,
                    Category = "Рыба соленая",
                    FishType = "Лосось",
                    Origin = "Норвегия",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Семга"
                },
                new Product
                {
                    Name = "Креветки тигровые",
                    Description = "Крупные тигровые креветки, замороженные",
                    Price = 2000,
                    DiscountPrice = 1799,
                    StockQuantity = 40,
                    Category = "Морепродукты",
                    FishType = "Креветки",
                    Origin = "Вьетнам",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Креветки"
                },
                new Product
                {
                    Name = "Кальмар свежий",
                    Description = "Свежий кальмар, очищенный и готовый к приготовлению",
                    Price = 600,
                    StockQuantity = 20,
                    Category = "Морепродукты",
                    FishType = "Кальмар",
                    Origin = "Россия",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Кальмар"
                },
                new Product
                {
                    Name = "Тунец стейк",
                    Description = "Стейки тунца премиум качества",
                    Price = 1800,
                    StockQuantity = 15,
                    Category = "Рыба свежая",
                    FishType = "Тунец",
                    Origin = "Испания",
                    IsAvailable = true,
                    IsExclusive = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Тунец"
                },
                new Product
                {
                    Name = "Окунь морской",
                    Description = "Свежий морской окунь, выловлен в Баренцевом море",
                    Price = 700,
                    StockQuantity = 35,
                    Category = "Рыба свежая",
                    FishType = "Окунь",
                    Origin = "Россия",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Окунь"
                },
                new Product
                {
                    Name = "Мидии в ракушках",
                    Description = "Свежие мидии в ракушках, идеальны для паэльи",
                    Price = 500,
                    StockQuantity = 60,
                    Category = "Морепродукты",
                    FishType = "Мидии",
                    Origin = "Россия",
                    IsAvailable = true,
                    ImageUrl = "https://via.placeholder.com/400x300?text=Мидии"
                }
            };

            _context.Products.AddRange(products);
        }

        // Создаем достижения
        if (!await _context.Achievements.AnyAsync())
        {
            var achievements = new List<Achievement>
            {
                new Achievement
                {
                    Name = "Первый заказ",
                    Description = "Сделайте свой первый заказ",
                    BadgeImageUrl = "https://via.placeholder.com/100x100?text=🎯",
                    Category = "Заказы",
                    PointsRequired = 10,
                    IsActive = true
                },
                new Achievement
                {
                    Name = "Рыбный гурман",
                    Description = "Сделайте 5 заказов",
                    BadgeImageUrl = "https://via.placeholder.com/100x100?text=🐟",
                    Category = "Заказы",
                    PointsRequired = 50,
                    IsActive = true
                },
                new Achievement
                {
                    Name = "Морской волк",
                    Description = "Сделайте 10 заказов",
                    BadgeImageUrl = "https://via.placeholder.com/100x100?text=⚓",
                    Category = "Заказы",
                    PointsRequired = 100,
                    IsActive = true
                },
                new Achievement
                {
                    Name = "Шеф-повар",
                    Description = "Поделитесь 3 фото блюд",
                    BadgeImageUrl = "https://via.placeholder.com/100x100?text=👨‍🍳",
                    Category = "UGC",
                    PointsRequired = 30,
                    IsActive = true
                },
                new Achievement
                {
                    Name = "Вкусный блогер",
                    Description = "Получите 10 лайков на ваших фото",
                    BadgeImageUrl = "https://via.placeholder.com/100x100?text=📸",
                    Category = "UGC",
                    PointsRequired = 50,
                    IsActive = true
                }
            };

            _context.Achievements.AddRange(achievements);
        }

        // Создаем награды
        if (!await _context.Rewards.AnyAsync())
        {
            var rewards = new List<Reward>
            {
                new Reward
                {
                    Name = "Скидка 5%",
                    Description = "Получите скидку 5% на следующий заказ",
                    RewardType = "Discount",
                    DiscountPercent = 5,
                    PointsRequired = 50,
                    IsActive = true
                },
                new Reward
                {
                    Name = "Скидка 10%",
                    Description = "Получите скидку 10% на следующий заказ",
                    RewardType = "Discount",
                    DiscountPercent = 10,
                    PointsRequired = 100,
                    IsActive = true
                },
                new Reward
                {
                    Name = "Фирменная кружка",
                    Description = "Получите фирменную кружку Дельта",
                    RewardType = "Merch",
                    PointsRequired = 200,
                    IsActive = true
                },
                new Reward
                {
                    Name = "Эксклюзивный набор",
                    Description = "Набор эксклюзивных товаров",
                    RewardType = "ExclusiveProduct",
                    PointsRequired = 500,
                    IsActive = true
                }
            };

            _context.Rewards.AddRange(rewards);
        }

        // Создаем тестовые заказы
        if (!await _context.Orders.AnyAsync() && testUser != null)
        {
            var product1 = await _context.Products.FirstOrDefaultAsync();
            var product2 = await _context.Products.Skip(1).FirstOrDefaultAsync();

            if (product1 != null && product2 != null)
            {
                var order1 = new Order
                {
                    OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-0001",
                    UserId = testUser.Id,
                    TotalAmount = 1799,
                    Status = OrderStatus.Delivered,
                    PaymentStatus = PaymentStatus.Paid,
                    DeliveryAddress = "ул. Ленина, д. 10, кв. 5",
                    DeliveryCity = "Москва",
                    DeliveryPostalCode = "101000",
                    CreatedAt = DateTime.UtcNow.AddDays(-10),
                    DeliveredAt = DateTime.UtcNow.AddDays(-8)
                };

                order1.OrderItems.Add(new OrderItem
                {
                    ProductId = product1.Id,
                    Quantity = 1,
                    UnitPrice = product1.DiscountPrice ?? product1.Price,
                    TotalPrice = product1.DiscountPrice ?? product1.Price
                });

                _context.Orders.Add(order1);

                var order2 = new Order
                {
                    OrderNumber = $"ORD-{DateTime.UtcNow:yyyyMMdd}-0002",
                    UserId = testUser.Id,
                    TotalAmount = 800,
                    Status = OrderStatus.InTransit,
                    PaymentStatus = PaymentStatus.Paid,
                    DeliveryAddress = "ул. Пушкина, д. 20, кв. 12",
                    DeliveryCity = "Санкт-Петербург",
                    DeliveryPostalCode = "190000",
                    CreatedAt = DateTime.UtcNow.AddDays(-3),
                    ShippedAt = DateTime.UtcNow.AddDays(-2)
                };

                order2.OrderItems.Add(new OrderItem
                {
                    ProductId = product2.Id,
                    Quantity = 1,
                    UnitPrice = product2.Price,
                    TotalPrice = product2.Price
                });

                _context.Orders.Add(order2);

                // Создаем отслеживание для второго заказа
                var tracking = new DeliveryTracking
                {
                    OrderId = order2.Id,
                    TrackingNumber = $"TRK-{order2.Id}-{DateTime.UtcNow:yyyyMMdd}",
                    CurrentLatitude = 59.9343m,
                    CurrentLongitude = 30.3351m,
                    CurrentLocation = "Санкт-Петербург, сортировочный центр",
                    EstimatedDeliveryDate = DateTime.UtcNow.AddDays(1),
                    LastUpdatedAt = DateTime.UtcNow
                };

                tracking.DeliveryEvents.Add(new DeliveryEvent
                {
                    EventDescription = "Заказ принят в обработку",
                    Location = "Москва, склад",
                    Latitude = 55.7558m,
                    Longitude = 37.6173m,
                    EventDate = DateTime.UtcNow.AddDays(-3)
                });

                tracking.DeliveryEvents.Add(new DeliveryEvent
                {
                    EventDescription = "Заказ отправлен",
                    Location = "Москва, сортировочный центр",
                    Latitude = 55.7558m,
                    Longitude = 37.6173m,
                    EventDate = DateTime.UtcNow.AddDays(-2)
                });

                tracking.DeliveryEvents.Add(new DeliveryEvent
                {
                    EventDescription = "Заказ в пути",
                    Location = "Санкт-Петербург, сортировочный центр",
                    Latitude = 59.9343m,
                    Longitude = 30.3351m,
                    EventDate = DateTime.UtcNow
                });

                _context.DeliveryTrackings.Add(tracking);
            }
        }

        // Создаем тестовые UGC посты
        if (!await _context.UgcPosts.AnyAsync() && testUser != null)
        {
            var product = await _context.Products.FirstOrDefaultAsync();
            if (product != null)
            {
                var post1 = new UgcPost
                {
                    UserId = testUser.Id,
                    ProductId = product.Id,
                    Caption = "Отличный лосось! Приготовил на гриле, получилось очень вкусно!",
                    ImageUrl = "https://via.placeholder.com/600x400?text=Фото+блюда+1",
                    LikesCount = 5,
                    CommentsCount = 2,
                    IsApproved = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-5)
                };

                post1.Tags.Add(new UgcTag { TagName = "лосось" });
                post1.Tags.Add(new UgcTag { TagName = "гриль" });

                _context.UgcPosts.Add(post1);

                var post2 = new UgcPost
                {
                    UserId = testUser.Id,
                    ProductId = product.Id,
                    Caption = "Семга на завтрак - лучший старт дня!",
                    ImageUrl = "https://via.placeholder.com/600x400?text=Фото+блюда+2",
                    LikesCount = 8,
                    CommentsCount = 1,
                    IsApproved = true,
                    CreatedAt = DateTime.UtcNow.AddDays(-2)
                };

                post2.Tags.Add(new UgcTag { TagName = "семга" });
                post2.Tags.Add(new UgcTag { TagName = "завтрак" });

                _context.UgcPosts.Add(post2);
            }
        }

        // Создаем конкурс
        if (!await _context.Contests.AnyAsync())
        {
            var contest = new Contest
            {
                Title = "Лучшее фото блюда из рыбы",
                Description = "Поделитесь фотографией вашего блюда из наших продуктов и выиграйте призы!",
                StartDate = DateTime.UtcNow.AddDays(-10),
                EndDate = DateTime.UtcNow.AddDays(20),
                PrizeDescription = "Главный приз - набор премиум рыбы на 5000 рублей!",
                IsActive = true
            };

            _context.Contests.Add(contest);
        }

        await _context.SaveChangesAsync();
    }
}

