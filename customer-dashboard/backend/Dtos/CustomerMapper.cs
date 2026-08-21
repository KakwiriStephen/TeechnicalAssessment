using CustomerDashboard.Api.Models;

namespace CustomerDashboard.Api.Dtos;

internal static class CustomerMapper
{
    public static CustomerListItemDto ToListItem(Customer customer, int orderCount) => new()
    {
        Id = customer.Id,
        FirstName = customer.FirstName,
        LastName = customer.LastName,
        Email = customer.Email,
        Phone = customer.Phone,
        Company = customer.Company,
        Status = customer.Status,
        CreatedAt = customer.CreatedAt,
        OrderCount = orderCount
    };

    public static CustomerDetailDto ToDetail(Customer customer) => new()
    {
        Id = customer.Id,
        FirstName = customer.FirstName,
        LastName = customer.LastName,
        Email = customer.Email,
        Phone = customer.Phone,
        Company = customer.Company,
        Status = customer.Status,
        CreatedAt = customer.CreatedAt,
        UpdatedAt = customer.UpdatedAt,
        Orders = customer.Orders
            .OrderByDescending(order => order.OrderedAt)
            .Select(ToOrder)
            .ToList()
    };

    public static OrderDto ToOrder(Order order) => new()
    {
        Id = order.Id,
        CustomerId = order.CustomerId,
        OrderNumber = order.OrderNumber,
        Title = order.Title,
        Amount = order.Amount,
        Status = order.Status,
        OrderedAt = order.OrderedAt
    };
}
