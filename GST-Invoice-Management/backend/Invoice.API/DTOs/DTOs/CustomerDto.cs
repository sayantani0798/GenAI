using System.ComponentModel.DataAnnotations;

namespace Invoice.API.DTOs
{
    public class CustomerDto
    {
        public int CustomerId { get; set; }

        [Required]
        [StringLength(150)]
        public string CustomerName { get; set; } = string.Empty;

        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Phone]
        public string Phone { get; set; } = string.Empty;

        [RegularExpression(@"^[0-9A-Z]{15}$",
            ErrorMessage = "GSTIN must contain 15 alphanumeric characters.")]
        public string GSTIN { get; set; } = string.Empty;

        public string Address { get; set; } = string.Empty;
    }
}