namespace UserAggregationApi.DTOs;

public class UserDetailsDto
{
    public int Id { get; set; }
    public string Name { get; set; } = "";
    public string Email { get; set; } = "";
    public List<PostDto> Posts { get; set; } = new();
    public List<TodoDto> Todos { get; set; } = new();
}
