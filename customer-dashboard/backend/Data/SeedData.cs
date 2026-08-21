using CustomerDashboard.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace CustomerDashboard.Api.Data;

public static class SeedData
{
    public static async Task EnsureSeededAsync(AppDbContext db, CancellationToken cancellationToken = default)
    {
        if (await db.Customers.AnyAsync(cancellationToken))
        {
            return;
        }

        var createdAt = new DateTime(2025, 11, 4, 9, 0, 0, DateTimeKind.Utc);
        var customers = CreateCustomers(createdAt);
        db.Customers.AddRange(customers);
        db.Orders.AddRange(CreateOrders(customers, createdAt));
        await db.SaveChangesAsync(cancellationToken);
    }

    private static List<Customer> CreateCustomers(DateTime createdAt) =>
    [
        Customer("Amelia", "Chen", "amelia.chen@northwind.dev", "+1 415 555 0142", "Northwind Labs", CustomerStatus.Active, createdAt),
        Customer("James", "Okonkwo", "james.okonkwo@contoso.com", "+44 20 7946 0958", "Contoso Retail", CustomerStatus.Active, createdAt.AddDays(2)),
        Customer("Sofia", "Bergström", "sofia.bergstrom@fabrikam.io", "+46 8 555 0199", "Fabrikam Design", CustomerStatus.Inactive, createdAt.AddDays(5)),
        Customer("Noah", "Patel", "noah.patel@adventure.works", "+1 206 555 0177", "Adventure Works", CustomerStatus.Active, createdAt.AddDays(7)),
        Customer("Elena", "Rossi", "elena.rossi@wideworld.importers", "+39 02 555 0110", "Wide World Importers", CustomerStatus.Active, createdAt.AddDays(8)),
        Customer("Liam", "Nguyen", "liam.nguyen@litware.co", "+1 650 555 0128", "Litware Analytics", CustomerStatus.Active, createdAt.AddDays(10)),
        Customer("Maya", "Hassan", "maya.hassan@tailspin.aero", "+971 4 555 0164", "Tailspin Toys", CustomerStatus.Inactive, createdAt.AddDays(12)),
        Customer("Oliver", "Wright", "oliver.wright@adatum.co.uk", "+44 161 555 0133", "A. Datum", CustomerStatus.Active, createdAt.AddDays(14)),
        Customer("Priya", "Shah", "priya.shah@woodgrove.bank", "+1 212 555 0186", "Woodgrove Bank", CustomerStatus.Active, createdAt.AddDays(16)),
        Customer("Mateo", "Silva", "mateo.silva@proseware.com", "+55 11 555 0144", "Proseware", CustomerStatus.Active, createdAt.AddDays(18)),
        Customer("Hannah", "Kim", "hannah.kim@blueyonder.travel", "+82 2 555 0171", "Blue Yonder Airlines", CustomerStatus.Active, createdAt.AddDays(19)),
        Customer("Ethan", "Brooks", "ethan.brooks@coho.vineyard", "+1 707 555 0155", "Coho Vineyard", CustomerStatus.Inactive, createdAt.AddDays(21)),
        Customer("Aisha", "Diallo", "aisha.diallo@humongous.insure", "+221 33 555 0120", "Humongous Insurance", CustomerStatus.Active, createdAt.AddDays(23)),
        Customer("Lucas", "Meier", "lucas.meier@thephone.company", "+49 30 555 0188", "The Phone Company", CustomerStatus.Active, createdAt.AddDays(24)),
        Customer("Chloe", "Martin", "chloe.martin@graphic.design", "+33 1 555 0192", "Graphic Design Institute", CustomerStatus.Active, createdAt.AddDays(26)),
        Customer("Daniel", "Ibrahim", "daniel.ibrahim@schoolof.fine.art", "+20 2 555 0160", "School of Fine Art", CustomerStatus.Inactive, createdAt.AddDays(28)),
        Customer("Isla", "MacLeod", "isla.macleod@alpine.ski", "+41 21 555 0147", "Alpine Ski House", CustomerStatus.Active, createdAt.AddDays(30)),
        Customer("Kenji", "Sato", "kenji.sato@southridge.video", "+81 3 555 0139", "Southridge Video", CustomerStatus.Active, createdAt.AddDays(32)),
        Customer("Nora", "Lindqvist", "nora.lindqvist@lucerne.publishing", "+46 31 555 0118", "Lucerne Publishing", CustomerStatus.Active, createdAt.AddDays(33)),
        Customer("Owen", "Bailey", "owen.bailey@city.power", "+1 312 555 0194", "City Power & Light", CustomerStatus.Active, createdAt.AddDays(35)),
        Customer("Fatima", "Al-Farsi", "fatima.alfarsi@consolidated.messenger", "+968 24 555 0122", "Consolidated Messenger", CustomerStatus.Inactive, createdAt.AddDays(37)),
        Customer("Ryan", "Foster", "ryan.foster@fourth.coffee", "+1 503 555 0166", "Fourth Coffee", CustomerStatus.Active, createdAt.AddDays(39)),
        Customer("Leila", "Kowalski", "leila.kowalski@trey.research", "+48 22 555 0151", "Trey Research", CustomerStatus.Active, createdAt.AddDays(41)),
        Customer("Marcus", "Bennett", "marcus.bennett@vanarsdel.ltd", "+1 617 555 0173", "VanArsdel Ltd", CustomerStatus.Active, createdAt.AddDays(43))
    ];

    private static List<Order> CreateOrders(IReadOnlyList<Customer> customers, DateTime createdAt)
    {
        var specs = new (int CustomerIndex, string Title, decimal Amount, OrderStatus Status, int DaysAfter)[]
        {
            (0, "Platform onboarding", 4800m, OrderStatus.Fulfilled, 12),
            (0, "Quarterly support retainer", 1200m, OrderStatus.Pending, 40),
            (1, "POS rollout — West region", 15600m, OrderStatus.Fulfilled, 18),
            (1, "Inventory sync add-on", 2100m, OrderStatus.Pending, 36),
            (3, "ERP integration sprint", 9200m, OrderStatus.Fulfilled, 20),
            (3, "Data warehouse load", 6400m, OrderStatus.Cancelled, 28),
            (3, "Executive dashboard", 3100m, OrderStatus.Pending, 44),
            (4, "Import workflow automation", 2750m, OrderStatus.Fulfilled, 22),
            (5, "Analytics workspace", 8900m, OrderStatus.Fulfilled, 26),
            (5, "Anomaly detection pack", 4300m, OrderStatus.Pending, 48),
            (7, "Identity provider upgrade", 3600m, OrderStatus.Fulfilled, 30),
            (8, "Risk scoring model", 11200m, OrderStatus.Pending, 38),
            (9, "Localization kit (PT-BR)", 1800m, OrderStatus.Fulfilled, 32),
            (10, "Crew scheduling module", 7400m, OrderStatus.Fulfilled, 34),
            (10, "Delay notification service", 1950m, OrderStatus.Pending, 50),
            (12, "Claims intake portal", 5600m, OrderStatus.Fulfilled, 36),
            (13, "Number porting batch", 2400m, OrderStatus.Cancelled, 29),
            (14, "Brand system refresh", 4100m, OrderStatus.Fulfilled, 41),
            (16, "Season pass CRM", 3300m, OrderStatus.Pending, 46),
            (17, "Catalog ingest pipeline", 6200m, OrderStatus.Fulfilled, 39),
            (18, "Rights management audit", 2800m, OrderStatus.Fulfilled, 42),
            (19, "Outage map widgets", 1500m, OrderStatus.Pending, 51),
            (21, "Loyalty punch-card rewrite", 2200m, OrderStatus.Fulfilled, 45),
            (22, "Lab instrument connector", 9700m, OrderStatus.Pending, 49),
            (23, "Board reporting pack", 3500m, OrderStatus.Fulfilled, 47)
        };

        return specs.Select((spec, index) => new Order
        {
            Id = Guid.NewGuid(),
            CustomerId = customers[spec.CustomerIndex].Id,
            OrderNumber = $"ORD-{1001 + index}",
            Title = spec.Title,
            Amount = spec.Amount,
            Status = spec.Status,
            OrderedAt = createdAt.AddDays(spec.DaysAfter)
        }).ToList();
    }

    private static Customer Customer(
        string firstName,
        string lastName,
        string email,
        string phone,
        string company,
        CustomerStatus status,
        DateTime createdAt) => new()
    {
        Id = Guid.NewGuid(),
        FirstName = firstName,
        LastName = lastName,
        Email = email,
        Phone = phone,
        Company = company,
        Status = status,
        CreatedAt = createdAt,
        UpdatedAt = createdAt
    };
}
