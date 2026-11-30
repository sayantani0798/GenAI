using System.ComponentModel.DataAnnotations;

namespace Invoice.API.DTOs
{
    public class ProductDto
    {
        public int ProductId { get; set; }

        [Required]
        [StringLength(150)]
        public string ProductName { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        [Range(typeof(decimal), "0.01", "9999999999999999.99")]
        public decimal Price { get; set; }

        [Range(0, 100)]
        public decimal GSTPercentage { get; set; }

        [Range(0, int.MaxValue)]
        public int StockQuantity { get; set; }
    }
}