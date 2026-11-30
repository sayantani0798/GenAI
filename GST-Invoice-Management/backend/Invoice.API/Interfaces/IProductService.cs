using Invoice.API.DTOs;

namespace Invoice.API.Interfaces
{
    public interface IProductService
    {
        Task<IEnumerable<ProductDto>> GetAllAsync();

        Task<ProductDto?> GetByIdAsync(int id);

        Task<ProductDto> AddAsync(ProductDto dto);

        Task<bool> UpdateAsync(int id, ProductDto dto);

        Task<bool> DeleteAsync(int id);
    }
}