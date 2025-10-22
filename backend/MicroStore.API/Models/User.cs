namespace MicroStore.API.Models
{
    // This is a simple User model before implementing .NET Identity
    public class User
    {
        public int Id { get; set; }
        public string Email { get; set; }
        public string PasswordHash { get; set; } // You would store a hash, not a plain password
        public string FullName { get; set; }
        public string Address { get; set; }
    }
}
