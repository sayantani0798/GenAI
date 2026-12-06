namespace Invoice.API.DTOs
{
    public class InvoiceResponseDto
    {
        public int InvoiceId { get; set; }

        public string InvoiceNumber { get; set; }
            = string.Empty;

        public int CustomerId { get; set; }

        public string CustomerName { get; set; }
            = string.Empty;

        public DateTime InvoiceDate { get; set; }

        public string SupplierStateCode { get; set; }
            = string.Empty;

        public string PlaceOfSupplyStateCode { get; set; }
            = string.Empty;

        public decimal TaxableAmount { get; set; }

        public decimal CGSTAmount { get; set; }

        public decimal SGSTAmount { get; set; }

        public decimal IGSTAmount { get; set; }

        public decimal TotalGST { get; set; }

        public decimal GrandTotal { get; set; }

        public List<InvoiceItemResponseDto> Items { get; set; }
            = new();
    }
}