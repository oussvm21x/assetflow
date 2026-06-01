using backend.Models;
using Microsoft.EntityFrameworkCore;

namespace backend.Data
{
    public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
    {
        public DbSet<Asset> Assets { get; set; } = null!;
        public DbSet<TimelineEvent> TimelineEvents { get; set; } = null!;

        public DbSet<Employee> Employees { get; set; } = null!;

        public DbSet<Assignment> Assignment { get; set; }


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {

            modelBuilder.Entity<Employee>().Property(e => e.Status).HasConversion<string>();
            modelBuilder.Entity<Employee>().Property(e => e.Role).HasConversion<string>();

            modelBuilder.Entity<Asset>().Property(a => a.Category).HasConversion<string>();
            modelBuilder.Entity<Asset>().Property(a => a.Status).HasConversion<string>();

            modelBuilder.Entity<Assignment>().Property(a => a.Condition).HasConversion<string>();

            modelBuilder.Entity<TimelineEvent>().Property(t => t.EventType).HasConversion<string>();

            base.OnModelCreating(modelBuilder);
           
        }
    }
}
