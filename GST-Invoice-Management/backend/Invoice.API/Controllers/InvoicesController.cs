using Invoice.API.DTOs;
using Invoice.API.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace Invoice.API.Controllers
{
    [Authorize]
    [Route("api/[controller]")]
    [ApiController]
    public class InvoicesController : ControllerBase
    {
        private readonly IInvoiceService _invoiceService;

        public InvoicesController(
            IInvoiceService invoiceService)
        {
            _invoiceService = invoiceService;
        }

        // POST: api/invoices
        [HttpPost]
        public async Task<IActionResult> CreateInvoice(
            CreateInvoiceDto dto)
        {
            try
            {
                var invoice = await _invoiceService
                    .CreateInvoiceAsync(dto);

                return CreatedAtAction(
                    nameof(GetInvoiceById),
                    new { id = invoice.InvoiceId },
                    invoice);
            }
            catch (KeyNotFoundException ex)
            {
                return NotFound(new
                {
                    message = ex.Message
                });
            }
            catch (ArgumentException ex)
            {
                return BadRequest(new
                {
                    message = ex.Message
                });
            }
        }

        // GET: api/invoices
        [HttpGet]
        public async Task<IActionResult> GetAllInvoices()
        {
            var invoices = await _invoiceService
                .GetAllInvoicesAsync();

            return Ok(invoices);
        }

        // GET: api/invoices/1
        [HttpGet("{id:int}")]
        public async Task<IActionResult> GetInvoiceById(int id)
        {
            var invoice = await _invoiceService
                .GetInvoiceByIdAsync(id);

            if (invoice == null)
                return NotFound(new
                {
                    message = "Invoice not found."
                });

            return Ok(invoice);
        }
    }
}