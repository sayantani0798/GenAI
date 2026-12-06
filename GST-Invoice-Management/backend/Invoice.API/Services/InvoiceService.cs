using System.Data;
using System.Security.Cryptography;
using Invoice.API.Data;
using Invoice.API.DTOs;
using Invoice.API.Helpers;
using Invoice.API.Interfaces;
using Invoice.API.Models;
using Microsoft.EntityFrameworkCore;
using InvoiceEntity = global::Invoice.API.Models.Invoice;

namespace Invoice.API.Services
{
    public class InvoiceService : IInvoiceService
    {
        private readonly ApplicationDbContext _context;
        private readonly IConfiguration _configuration;

        public InvoiceService(
            ApplicationDbContext context,
            IConfiguration configuration)
        {
            _context = context;
            _configuration = configuration;
        }

        public async Task<InvoiceResponseDto> CreateInvoiceAsync(
            CreateInvoiceDto dto)
        {
            if (dto.Items == null || dto.Items.Count == 0)
                throw new ArgumentException(
                    "At least one invoice item is required.");

            var supplierStateCode =
                _configuration["Supplier:StateCode"];

            if (string.IsNullOrWhiteSpace(supplierStateCode))
                throw new InvalidOperationException(
                    "Supplier state code is not configured.");

            await using var transaction =
                await _context.Database.BeginTransactionAsync(
                    IsolationLevel.Serializable);

            try
            {
                // Validate customer
                var customer = await _context.Customers
                    .FindAsync(dto.CustomerId);

                if (customer == null)
                    throw new KeyNotFoundException(
                        "Customer not found.");

                // Create invoice
                var invoice = new Invoice
                {
                    InvoiceNumber = GenerateInvoiceNumber(),
                    CustomerId = customer.CustomerId,
                    Customer = customer,
                    InvoiceDate = DateTime.UtcNow,
                    SupplierStateCode = supplierStateCode,
                    PlaceOfSupplyStateCode =
                        dto.PlaceOfSupplyStateCode,
                    CreatedAt = DateTime.UtcNow
                };

                // Process invoice items
                foreach (var item in dto.Items)
                {
                    if (item.Quantity <= 0)
                        throw new ArgumentException(
                            "Quantity must be greater than zero.");

                    var product = await _context.Products
                        .FindAsync(item.ProductId);

                    if (product == null)
                        throw new KeyNotFoundException(
                            $"Product {item.ProductId} not found.");

                    if (product.StockQuantity < item.Quantity)
                        throw new ArgumentException(
                            $"Insufficient stock for " +
                            $"{product.ProductName}.");

                    // Calculate GST
                    var gst = GSTCalculator.Calculate(
                        product.Price,
                        item.Quantity,
                        product.GSTPercentage,
                        supplierStateCode,
                        dto.PlaceOfSupplyStateCode);

                    var invoiceItem = new InvoiceItem
                    {
                        ProductId = product.ProductId,
                        ProductName = product.ProductName,
                        Quantity = item.Quantity,
                        UnitPrice = product.Price,
                        GSTPercentage = product.GSTPercentage,

                        TaxableAmount = gst.TaxableAmount,
                        CGSTAmount = gst.CGST,
                        SGSTAmount = gst.SGST,
                        IGSTAmount = gst.IGST,
                        TotalGST = gst.TotalGST,
                        LineTotal = gst.GrandTotal
                    };

                    invoice.Items.Add(invoiceItem);

                    // Calculate invoice totals
                    invoice.TaxableAmount +=
                        invoiceItem.TaxableAmount;

                    invoice.CGSTAmount +=
                        invoiceItem.CGSTAmount;

                    invoice.SGSTAmount +=
                        invoiceItem.SGSTAmount;

                    invoice.IGSTAmount +=
                        invoiceItem.IGSTAmount;

                    invoice.TotalGST +=
                        invoiceItem.TotalGST;

                    invoice.GrandTotal +=
                        invoiceItem.LineTotal;

                    // Deduct product stock
                    product.StockQuantity -= item.Quantity;
                }

                // Save invoice and stock changes
                await _context.Invoices.AddAsync(invoice);

                await _context.SaveChangesAsync();

                var response = MapToDto(invoice);

                await transaction.CommitAsync();

                return response;
            }
            catch
            {
                await transaction.RollbackAsync();
                _context.ChangeTracker.Clear();
                throw;
            }
        }

        // Get all invoices
        public async Task<IEnumerable<InvoiceResponseDto>>
            GetAllInvoicesAsync()
        {
            var invoices = await _context.Invoices
                .AsNoTracking()
                .Include(i => i.Customer)
                .Include(i => i.Items)
                .OrderByDescending(i => i.InvoiceDate)
                .ToListAsync();

            return invoices.Select(MapToDto).ToList();
        }

        // Get invoice by ID
        public async Task<InvoiceResponseDto?>
            GetInvoiceByIdAsync(int id)
        {
            var invoice = await _context.Invoices
                .AsNoTracking()
                .Include(i => i.Customer)
                .Include(i => i.Items)
                .FirstOrDefaultAsync(i => i.InvoiceId == id);

            if (invoice == null)
                return null;

            return MapToDto(invoice);
        }

        // Generate temporary invoice reference
        private static string GenerateInvoiceNumber()
        {
            var randomPart = Convert.ToHexString(
                RandomNumberGenerator.GetBytes(5));

            return $"INV-{randomPart}";
        }

        // Convert entity to response DTO
        private static InvoiceResponseDto MapToDto(
            Invoice invoice)
        {
            return new InvoiceResponseDto
            {
                InvoiceId = invoice.InvoiceId,
                InvoiceNumber = invoice.InvoiceNumber,
                CustomerId = invoice.CustomerId,
                CustomerName = invoice.Customer.CustomerName,
                InvoiceDate = invoice.InvoiceDate,

                SupplierStateCode =
                    invoice.SupplierStateCode,

                PlaceOfSupplyStateCode =
                    invoice.PlaceOfSupplyStateCode,

                TaxableAmount = invoice.TaxableAmount,
                CGSTAmount = invoice.CGSTAmount,
                SGSTAmount = invoice.SGSTAmount,
                IGSTAmount = invoice.IGSTAmount,
                TotalGST = invoice.TotalGST,
                GrandTotal = invoice.GrandTotal,

                Items = invoice.Items.Select(item =>
                    new InvoiceItemResponseDto
                    {
                        ProductId = item.ProductId,
                        ProductName = item.ProductName,
                        Quantity = item.Quantity,
                        UnitPrice = item.UnitPrice,

                        GSTPercentage = item.GSTPercentage,
                        TaxableAmount = item.TaxableAmount,
                        CGSTAmount = item.CGSTAmount,
                        SGSTAmount = item.SGSTAmount,
                        IGSTAmount = item.IGSTAmount,
                        TotalGST = item.TotalGST,
                        LineTotal = item.LineTotal

                    }).ToList()
            };
        }
    }
}