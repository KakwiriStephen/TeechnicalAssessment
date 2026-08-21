using CustomerDashboard.Api.Data;
using CustomerDashboard.Api.Dtos;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace CustomerDashboard.Api.Controllers;

[ApiController]
[Route("api/orders")]
public sealed class OrdersController(AppDbContext db) : ControllerBase
{
    [HttpPut("{id:guid}")]
    public async Task<ActionResult<OrderDto>> Update(
        Guid id,
        [FromBody] UpsertOrderRequest request,
        CancellationToken cancellationToken)
    {
        var order = await db.Orders.FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);
        if (order is null)
        {
            return NotFound();
        }

        order.Title = request.Title.Trim();
        order.Amount = decimal.Round(request.Amount, 2, MidpointRounding.AwayFromZero);
        order.Status = request.Status;

        await db.SaveChangesAsync(cancellationToken);
        return Ok(CustomerMapper.ToOrder(order));
    }

    [HttpDelete("{id:guid}")]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var order = await db.Orders.FirstOrDefaultAsync(entity => entity.Id == id, cancellationToken);
        if (order is null)
        {
            return NotFound();
        }

        db.Orders.Remove(order);
        await db.SaveChangesAsync(cancellationToken);
        return NoContent();
    }
}
