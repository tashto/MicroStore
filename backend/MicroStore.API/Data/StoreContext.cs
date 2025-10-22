using MicroStore.API.Models;
using Microsoft.EntityFrameworkCore;

namespace MicroStore.API.Data
{
    public class StoreContext : DbContext
    {
        public StoreContext(DbContextOptions<StoreContext> options) : base(options)
        {
        }

        public DbSet<Product> Products { get; set; }
        // You would add DbSet<Order> and DbSet<User> here later

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // Seed the database with a few products
            modelBuilder.Entity<Product>().HasData(
                new Product
                {
                    Id = 1,
                    Name = "Classic Leather-Bound Journal",
                    Description = "A beautiful, handcrafted journal with 200 lined pages. Perfect for writers and artists.",
                    Price = 29.99m,
                    ImageUrl = "https://placehold.co/600x400/5a4a42/white?text=Classic+Journal"
                },
                new Product
                {
                    Id = 2,
                    Name = "Artisan Fountain Pen",
                    Description = "A smooth-writing fountain pen with a medium nib, made from reclaimed oak.",
                    Price = 75.50m,
                    ImageUrl = "https://placehold.co/600x400/333333/white?text=Fountain+Pen"
                },
                new Product
                {
                    Id = 3,
                    Name = "Set of 12 Watercolor Paints",
                    Description = "Vibrant, professional-grade watercolor paints in a portable tin case.",
                    Price = 45.00m,
                    ImageUrl = "https://placehold.co/600x400/4a5568/white?text=Watercolors"
                }
            );
        }
    }
}
