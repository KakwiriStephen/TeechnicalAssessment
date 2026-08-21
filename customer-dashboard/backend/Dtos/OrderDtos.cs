using System.ComponentModel.DataAnnotations;
using CustomerDashboard.Api.Models;

namespace CustomerDashboard.Api.Dtos;

public sealed class OrderDto
{
    public required Guid Id { get; init; }
    public required Guid CustomerId { get; init; }
    public required string OrderNumber { get; init; }
    public required string Title { get; init; }
    public required decimal Amount { get; init; }
    public required OrderStatus Status { get; init; }
    public required DateTime OrderedAt { get; init; }
}

public sealed class UpsertOrderRequest
{
    [Required, StringLength(200, MinimumLength = 1)]
    public required string Title { get; init; }

    [Range(0.01, 1_000_000)]
    public required decimal Amount { get; init; }

    [Required]
    [EnumDataType(typeof(OrderStatus))]
    public required OrderStatus Status { get; init; }
}
