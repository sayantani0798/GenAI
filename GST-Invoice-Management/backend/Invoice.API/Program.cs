using Microsoft.EntityFrameworkCore;
using Invoice.API.Data;
using Invoice.API.Interfaces;
using Invoice.API.Repositories;
using Invoice.API.Services;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();

builder.Services.AddOpenApi();

// Database connection
builder.Services.AddDbContext<ApplicationDbContext>(options =>
    options.UseSqlServer(
        builder.Configuration.GetConnectionString(
            "DefaultConnection")));

// Customer repository and service
builder.Services.AddScoped<ICustomerRepository,
    CustomerRepository>();

builder.Services.AddScoped<ICustomerService,
    CustomerService>();

// Product repository and service
builder.Services.AddScoped<IProductRepository,
    ProductRepository>();

builder.Services.AddScoped<IProductService,
    ProductService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();