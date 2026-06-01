namespace backend.DTOs
{
    public class UpdateEmployeeDto
    {
        public string Name { set; get;  }
        public string Email { set; get; }
        public string Department { set; get; }
        public string Location { set; get; }
        public string? AvatarUrl { set; get; }
    }
}
