using backend.Enums;
using System;

namespace backend.Models
{
    public class Employee
    {
        public string Id { get; private set; }
        public string Name { get; private set; }
        public string Email { get; private set; }

        public string Department { get; private set; }

        public string Location { get; private set; } 

        public string? AvatarUrl { get; private set; }

        public EmployeeStatus Status { get; private set; }

        public EmployeeRole Role { get; private set; }

        public ICollection<Assignment> Assignments { get; private set; } = new List<Assignment>();


        public string? PasswordHash { get; private set; }
        protected Employee() { }

        public Employee(string name, string email, string department, string location, string? avatarUrl = null)
        {
            Id = Guid.NewGuid().ToString();
            Name = name ?? string.Empty;
            Email = email ?? string.Empty;
            Department = department ?? string.Empty;
            Location = location ?? string.Empty;
            AvatarUrl = avatarUrl;
            Status = EmployeeStatus.Active;
            Role = EmployeeRole.employee;
        }

        public void UpdateProfile(string name , string email , string location, string department, string avatarUrl)
        {
            
            if (!string.IsNullOrWhiteSpace(name)) Name = name;
            if (!string.IsNullOrWhiteSpace(email)) Email = email;
            if (!string.IsNullOrWhiteSpace(location)) Location = location;
            if (!string.IsNullOrWhiteSpace(department)) Department = department;
            AvatarUrl = avatarUrl;
        }

        public void Deactivate()
        {
            Status = EmployeeStatus.Inactive;
        }

        public void Activate()
        {
            Status = EmployeeStatus.Active;
        }

        public void PromoteToAdmin()
        {
            Role = EmployeeRole.admin;
        }

        public void SetPassword(string hashedPassword)
        {
            // Block regular employees from getting a password
            if (Role != EmployeeRole.admin)
            {
                throw new InvalidOperationException("Only administrators can be assigned a password.");
            }

            if (string.IsNullOrWhiteSpace(hashedPassword))
            {
                throw new ArgumentException("Password hash cannot be empty.");
            }

            PasswordHash = hashedPassword;
        }


    }
}
