namespace backend.DTOs
{
    public class CreateEmployeeDto
    {
        public string Name { get; set; } = string.Empty;

        public string Email { get; set; }

        public string Department { get; set; }

        public string Location { get; set; }

        public string ? AvatarUrl { get; set; }
    }
}
