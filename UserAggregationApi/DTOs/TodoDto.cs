namespace UserAggregationApi.DTOs;

public class TodoDto
{
    public int Id { get; set; }
    public string Title { get; set; } = "";
    public bool Completed { get; set; }
}
