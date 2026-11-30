using Invoice.API.DTOs;
using Invoice.API.Interfaces;
using Invoice.API.Models;

namespace Invoice.API.Services
{
    public class ProductService : IProductService
    {
        private readonly IProductRepository _repository;

        public ProductService(IProductRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<ProductDto>> GetAllAsync()
        {
            var products = await _repository.GetAllAsync();

            return products.Select(MapToDto).ToList();
        }

        public async Task<ProductDto?> GetByIdAsync(int id)
        {
            var product = await _repository.GetByIdAsync(id);

            return product == null ? null : MapToDto(product);
        }

        public async Task<ProductDto> AddAsync(ProductDto dto)
        {
            var product = new Product
            {
                ProductName = dto.ProductName,
                Description = dto.Description,
                Price = dto.Price,
                GSTPercentage = dto.GSTPercentage,
                StockQuantity = dto.StockQuantity,
                CreatedAt = DateTime.UtcNow
            };

            var result = await _repository.AddAsync(product);

            return MapToDto(result);
        }

        public async Task<bool> UpdateAsync(
            int id, ProductDto dto)
        {
            var product = await _repository.GetByIdAsync(id);

            if (product == null)
                return false;

            product.ProductName = dto.ProductName;
            product.Description = dto.Description;
            product.Price = dto.Price;
            product.GSTPercentage = dto.GSTPercentage;
            product.StockQuantity = dto.StockQuantity;

            return await _repository.UpdateAsync(product);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }

        private static ProductDto MapToDto(Product product)
        {
            return new ProductDto
            {
                ProductId = product.ProductId,
                ProductName = product.ProductName,
                Description = product.Description,
                Price = product.Price,
                GSTPercentage = product.GSTPercentage,
                StockQuantity = product.StockQuantity
            };
        }
    }
}