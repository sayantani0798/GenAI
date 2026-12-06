using Invoice.API.DTOs;

namespace Invoice.API.Interfaces
{
    public interface IInvoiceService
    {
        Task<InvoiceResponseDto> CreateInvoiceAsync(
            CreateInvoiceDto dto);

        Task<IEnumerable<InvoiceResponseDto>>
            GetAllInvoicesAsync();

        Task<InvoiceResponseDto?> GetInvoiceByIdAsync(
            int id);
    }
}
