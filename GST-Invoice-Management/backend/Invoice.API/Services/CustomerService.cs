using Invoice.API.DTOs;
using Invoice.API.Interfaces;
using Invoice.API.Models;

namespace Invoice.API.Services
{
    public class CustomerService : ICustomerService
    {
        private readonly ICustomerRepository _repository;

        public CustomerService(ICustomerRepository repository)
        {
            _repository = repository;
        }

        public async Task<IEnumerable<CustomerDto>> GetAllAsync()
        {
            var customers = await _repository.GetAllAsync();

            return customers.Select(MapToDto).ToList();
        }

        public async Task<CustomerDto?> GetByIdAsync(int id)
        {
            var customer = await _repository.GetByIdAsync(id);

            return customer == null ? null : MapToDto(customer);
        }

        public async Task<CustomerDto> AddAsync(CustomerDto dto)
        {
            var customer = new Customer
            {
                CustomerName = dto.CustomerName,
                Email = dto.Email,
                Phone = dto.Phone,
                GSTIN = dto.GSTIN,
                Address = dto.Address,
                CreatedAt = DateTime.UtcNow
            };

            var result = await _repository.AddAsync(customer);

            return MapToDto(result);
        }

        public async Task<bool> UpdateAsync(int id, CustomerDto dto)
        {
            var customer = await _repository.GetByIdAsync(id);

            if (customer == null)
                return false;

            customer.CustomerName = dto.CustomerName;
            customer.Email = dto.Email;
            customer.Phone = dto.Phone;
            customer.GSTIN = dto.GSTIN;
            customer.Address = dto.Address;

            return await _repository.UpdateAsync(customer);
        }

        public async Task<bool> DeleteAsync(int id)
        {
            return await _repository.DeleteAsync(id);
        }

        private static CustomerDto MapToDto(Customer customer)
        {
            return new CustomerDto
            {
                CustomerId = customer.CustomerId,
                CustomerName = customer.CustomerName,
                Email = customer.Email,
                Phone = customer.Phone,
                GSTIN = customer.GSTIN,
                Address = customer.Address
            };
        }
    }
}