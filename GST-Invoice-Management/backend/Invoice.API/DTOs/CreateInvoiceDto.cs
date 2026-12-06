using System.ComponentModel.DataAnnotations;

namespace Invoice.API.DTOs
{
    public class CreateInvoiceDto
    {
        [Range(1, int.MaxValue)]
        public int CustomerId { get; set; }

        [Required]
        [RegularExpression(@"^[0-9]{2}$")]
        public string PlaceOfSupplyStateCode { get; set; }
            = string.Empty;

        [Required]
        [MinLength(1)]
        public List<CreateInvoiceItemDto> Items { get; set; }
            = new();
    }
}
