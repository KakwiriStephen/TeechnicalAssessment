namespace CustomerDashboard.Api.Models;

public sealed class Order
{
    public Guid Id { get; set; }
    public Guid CustomerId { get; set; }
    public Customer? Customer { get; set; }
    public required string OrderNumber { get; set; }
    public required string Title { get; set; }
    public decimal Amount { get; set; }
    public OrderStatus Status { get; set; }
    public DateTime OrderedAt { get; set; }
}
