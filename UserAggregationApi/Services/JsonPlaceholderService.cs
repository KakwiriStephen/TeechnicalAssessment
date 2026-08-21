using System.Net;
using System.Text.Json;
using UserAggregationApi.DTOs;
using UserAggregationApi.Models;

namespace UserAggregationApi.Services;

public class JsonPlaceholderService : IJsonPlaceholderService
{
    private readonly HttpClient _httpClient;

    public JsonPlaceholderService(HttpClient httpClient)
    {
        _httpClient = httpClient;
    }

    public async Task<UserDetailsDto?> GetUserDetailsAsync(int id)
    {
        var user = await GetUserAsync(id);
        if (user is null)
        {
            return null;
        }

        var postsTask = GetPostsAsync(id);
        var todosTask = GetTodosAsync(id);
        await Task.WhenAll(postsTask, todosTask);

        return new UserDetailsDto
        {
            Id = user.Id,
            Name = user.Name,
            Email = user.Email,
            Posts = MapPosts(await postsTask),
            Todos = MapTodos(await todosTask)
        };
    }

    private async Task<User?> GetUserAsync(int id)
    {
        var response = await _httpClient.GetAsync($"users/{id}");

        if (response.StatusCode == HttpStatusCode.NotFound)
        {
            return null;
        }

        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<User>()
               ?? throw new JsonException("User payload was empty.");
    }

    private async Task<List<Post>> GetPostsAsync(int userId)
    {
        var response = await _httpClient.GetAsync($"posts?userId={userId}");
        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<List<Post>>()
               ?? new List<Post>();
    }

    private async Task<List<Todo>> GetTodosAsync(int userId)
    {
        var response = await _httpClient.GetAsync($"todos?userId={userId}");
        response.EnsureSuccessStatusCode();

        return await response.Content.ReadFromJsonAsync<List<Todo>>()
               ?? new List<Todo>();
    }

    private static List<PostDto> MapPosts(IEnumerable<Post> posts) =>
        posts.Select(post => new PostDto
        {
            Id = post.Id,
            Title = post.Title,
            Body = post.Body
        }).ToList();

    private static List<TodoDto> MapTodos(IEnumerable<Todo> todos) =>
        todos.Select(todo => new TodoDto
        {
            Id = todo.Id,
            Title = todo.Title,
            Completed = todo.Completed
        }).ToList();
}

