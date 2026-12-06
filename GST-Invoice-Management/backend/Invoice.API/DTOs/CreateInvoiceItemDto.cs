using System.ComponentModel.DataAnnotations;

namespace Invoice.API.DTOs
{
    public class CreateInvoiceItemDto
    {
        [Range(1, int.MaxValue)]
        public int ProductId { get; set; }

        [Range(1, int.MaxValue)]
        public int Quantity { get; set; }
    }
}
