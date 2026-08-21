using System.Text.Json;
using Microsoft.AspNetCore.Mvc;
using UserAggregationApi.DTOs;
using UserAggregationApi.Services;

namespace UserAggregationApi.Controllers;

[ApiController]
[Route("api/users")]
public class UsersController : ControllerBase
{
    private readonly IJsonPlaceholderService _service;
    private readonly ILogger<UsersController> _logger;

    public UsersController(IJsonPlaceholderService service, ILogger<UsersController> logger)
    {
        _service = service;
        _logger = logger;
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<UserDetailsDto>> GetUser(int id)
    {
        try
        {
            var user = await _service.GetUserDetailsAsync(id);

            if (user is null)
            {
                return NotFound(Error("User was not found."));
            }

            return Ok(user);
        }
        catch (JsonException ex)
        {
            _logger.LogError(ex, "JSONPlaceholder returned an unexpected payload for user {UserId}", id);
            return StatusCode(
                StatusCodes.Status502BadGateway,
                Error("The external API returned an unexpected response.")
            );
        }
        catch (HttpRequestException ex)
        {
            _logger.LogError(ex, "JSONPlaceholder request failed for user {UserId}", id);
            return StatusCode(
                StatusCodes.Status503ServiceUnavailable,
                Error("The external API is currently unavailable.")
            );
        }
        catch (TaskCanceledException ex)
        {
            _logger.LogError(ex, "JSONPlaceholder request timed out for user {UserId}", id);
            return StatusCode(
                StatusCodes.Status504GatewayTimeout,
                Error("The external API request timed out.")
            );
        }
    }

    private static ErrorResponseDto Error(string message) => new() { Message = message };
}
