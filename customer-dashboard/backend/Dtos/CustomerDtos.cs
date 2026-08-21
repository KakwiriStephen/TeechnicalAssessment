using System.ComponentModel.DataAnnotations;
using CustomerDashboard.Api.Models;

namespace CustomerDashboard.Api.Dtos;

public sealed class CustomerListItemDto
{
    public required Guid Id { get; init; }
    public required string FirstName { get; init; }
    public required string LastName { get; init; }
    public required string Email { get; init; }
    public string? Phone { get; init; }
    public string? Company { get; init; }
    public required CustomerStatus Status { get; init; }
    public required DateTime CreatedAt { get; init; }
    public required int OrderCount { get; init; }
}

public sealed class CustomerDetailDto
{
    public required Guid Id { get; init; }
    public required string FirstName { get; init; }
    public required string LastName { get; init; }
    public required string Email { get; init; }
    public string? Phone { get; init; }
    public string? Company { get; init; }
    public required CustomerStatus Status { get; init; }
    public required DateTime CreatedAt { get; init; }
    public required DateTime UpdatedAt { get; init; }
    public required IReadOnlyList<OrderDto> Orders { get; init; }
}

public sealed class UpsertCustomerRequest
{
    [Required, StringLength(100, MinimumLength = 1)]
    public required string FirstName { get; init; }

    [Required, StringLength(100, MinimumLength = 1)]
    public required string LastName { get; init; }

    [Required, EmailAddress, StringLength(256)]
    public required string Email { get; init; }

    [Phone, StringLength(30)]
    public string? Phone { get; init; }

    [StringLength(200)]
    public string? Company { get; init; }

    [Required]
    [EnumDataType(typeof(CustomerStatus))]
    public required CustomerStatus Status { get; init; }
}
