using UserAggregationApi.DTOs;

namespace UserAggregationApi.Services;

public interface IJsonPlaceholderService
{
    Task<UserDetailsDto?> GetUserDetailsAsync(int id);
}


//Defines the contract,
//Says what should be done and not how

