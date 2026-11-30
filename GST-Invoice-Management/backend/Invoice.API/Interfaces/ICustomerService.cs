using Invoice.API.DTOs;

namespace Invoice.API.Interfaces
{
    public interface ICustomerService
    {
        Task<IEnumerable<CustomerDto>> GetAllAsync();

        Task<CustomerDto?> GetByIdAsync(int id);

        Task<CustomerDto> AddAsync(CustomerDto dto);

        Task<bool> UpdateAsync(int id, CustomerDto dto);

        Task<bool> DeleteAsync(int id);
    }
}