using System.ComponentModel.DataAnnotations.Schema;

namespace MicroStore.API.Models
{
    public class Order
    {
        public int Id { get; set; }
        public int UserId { get; set; } // Foreign key to the User
        public DateTime OrderDate { get; set; }

        [Column(TypeName = "decimal(18, 2)")]
        public decimal TotalAmount { get; set; }
        public string ShippingAddress { get; set; }

        // Navigation properties
        // public User User { get; set; }
        // public List<OrderItem> OrderItems { get; set; }
    }

    // You would also create an OrderItem.cs
    // public class OrderItem
    // {
    //     public int Id { get; set; }
    //     public int OrderId { get; set; }
    //     public int ProductId { get; set; }
    //     public int Quantity { get; set; }
    //     [Column(TypeName = "decimal(18, 2)")]
    //     public decimal UnitPrice { get; set; }
    // 
    //     public Order Order { get; set; }
    //     public Product Product { get; set; }
    // }
}
