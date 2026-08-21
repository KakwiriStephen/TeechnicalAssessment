using CustomerDashboard.Api.Data;
using CustomerDashboard.Api.Dtos;
using CustomerDashboard.Api.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CustomerDashboard.Api.Controllers;

[ApiController]
[Route("api/customers")]
public sealed class CustomersController(AppDbContext db) : ControllerBase
{
    private const int DefaultPageSize = 10;
    private const int MaxPageSize = 50;

    [HttpGet]
    public async Task<ActionResult<PagedResult<CustomerListItemDto>>> List(
        [FromQuery] string? search,
        [FromQuery] int page = 1,
        [FromQuery] int pageSize = DefaultPageSize,
        CancellationToken cancellationToken = default)
    {
        page = Math.Max(page, 1);
        pageSize = Math.Clamp(pageSize, 1, MaxPageSize);

        var query = db.Customers.AsNoTracking();
        var term = search?.Trim();

        if (!string.IsNullOrWhiteSpace(term))
        {
            var pattern = $"%{EscapeILike(term)}%";
            query = query.Where(customer =>
                EF.Functions.ILike(customer.FirstName, pattern) ||
                EF.Functions.ILike(customer.LastName, pattern) ||
                EF.Functions.ILike(customer.Email, pattern) ||
                (customer.Company != null && EF.Functions.ILike(customer.Company, pattern)));
        }

        var totalCount = await query.CountAsync(cancellationToken);

        var pageRows = await query
            .OrderBy(customer => customer.LastName)
            .ThenBy(customer => customer.FirstName)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .Select(customer => new
            {
                Customer = customer,
                OrderCount = customer.Orders.Count
            })
            .ToListAsync(cancellationToken);

        return Ok(new PagedResult<CustomerListItemDto>
        {
            Items = pageRows.Select(row => CustomerMapper.ToListItem(row.Customer, row.OrderCount)).ToList(),
            Page = page,
            PageSize = pageSize,
            TotalCount = totalCount
        });
    }

    [HttpGet("{id:guid}")]
    public async Task<ActionResult<CustomerDetailDto>> Get(Guid id, CancellationToken cancellationToken)
    {
        var customer = await db.Customers
            .AsNoTracking()
            .Include(entity => entity.Orders)
            .FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);

        if (customer is null)
        {
            return NotFound();
        }

        return Ok(CustomerMapper.ToDetail(customer));
    }

    [HttpPost]
    public async Task<ActionResult<CustomerDetailDto>> Create(
        [FromBody] UpsertCustomerRequest request,
        CancellationToken cancellationToken)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await db.Customers.AnyAsync(customer => customer.Email == email, cancellationToken))
        {
            return EmailConflict();
        }

        var now = DateTime.UtcNow;
        var customer = new Customer
        {
            Id = Guid.NewGuid(),
            FirstName = request.FirstName.Trim(),
            LastName = request.LastName.Trim(),
            Email = email,
            Phone = NormalizeOptional(request.Phone),
            Company = NormalizeOptional(request.Company),
            Status = request.Status,
            CreatedAt = now,
            UpdatedAt = now
        };

        db.Customers.Add(customer);
        await db.SaveChangesAsync(cancellationToken);

        return CreatedAtAction(nameof(Get), new { id = customer.Id }, CustomerMapper.ToDetail(customer));
    }

    [HttpPut("{id:guid}")]
    public async Task<ActionResult<CustomerDetailDto>> Update(
        Guid id,
        [FromBody] UpsertCustomerRequest request,
        CancellationToken cancellationToken)
    {
        var customer = await db.Customers
            .Include(entity => entity.Orders)
            .FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);

        if (customer is null)
        {
            return NotFound();
        }

        var email = request.Email.Trim().ToLowerInvariant();
        var emailTaken = await db.Customers.AnyAsync(
            entity => entity.Email == email && entity.Id != id,
            cancellationToken);

        if (emailTaken)
        {
            return EmailConflict();
        }

        customer.FirstName = request.FirstName.Trim();
        customer.LastName = request.LastName.Trim();
        customer.Email = email;
        customer.Phone = NormalizeOptional(request.Phone);
        customer.Company = NormalizeOptional(request.Company);
        customer.Status = request.Status;
        customer.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync(cancellationToken);
        return Ok(CustomerMapper.ToDetail(customer));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var customer = await db.Customers.FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);
        if (customer is null)
        {
            return NotFound();
        }

        db.Customers.Remove(customer);
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:guid}/orders")]
    public async Task<ActionResult<OrderDto>> CreateOrder(
        Guid id,
        [FromBody] UpsertOrderRequest request,
        CancellationToken cancellationToken)
    {
        var exists = await db.Customers.AnyAsync(customer => customer.Id == id, cancellationToken);
        if (!exists)
        {
            return NotFound();
        }

        var orderCount = await db.Orders.CountAsync(cancellationToken);
        var order = new Order
        {
            Id = Guid.NewGuid(),
            CustomerId = id,
            OrderNumber = $"ORD-{1001 + orderCount}",
            Title = request.Title.Trim(),
            Amount = decimal.Round(request.Amount, 2, MidpointRounding.AwayFromZero),
            Status = request.Status,
            OrderedAt = DateTime.UtcNow
        };

        db.Orders.Add(order);
        await db.SaveChangesAsync(cancellationToken);
        return CreatedAtAction(nameof(Get), new { id }, CustomerMapper.ToOrder(order));
    }

    private ConflictObjectResult EmailConflict() =>
        Conflict(new ProblemDetails
        {
            Title = "Email already in use",
            Detail = "Another customer already uses this email address.",
            Status = StatusCodes.Status409Conflict
        });

    private static string? NormalizeOptional(string? value)
    {
        var trimmed = value?.Trim();
        return string.IsNullOrWhiteSpace(trimmed) ? null : trimmed;
    }

    private static string EscapeILike(string value) =>
        value.Replace("\\", "\\\\", StringComparison.Ordinal)
            .Replace("%", "\\%", StringComparison.Ordinal)
            .Replace("_", "\\_", StringComparison.Ordinal);
}
