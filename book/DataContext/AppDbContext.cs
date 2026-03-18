using book.DataContext.Entities;
using Microsoft.EntityFrameworkCore;

namespace book.DataContext
{
    public class AppDbContext: DbContext
    {
            
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        public DbSet<Product> Products { get; set; }
        public DbSet<Category> Categories { get; set; }
         public DbSet<Author> Authors { get; set; }
         public DbSet<Bio> Bios { get; set; }
         public DbSet<SocialLink> SocialLinks { get; set; }
    }
}
