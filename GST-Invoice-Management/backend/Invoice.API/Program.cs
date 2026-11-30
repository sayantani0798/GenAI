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

// Repository registration
builder.Services.AddScoped<ICustomerRepository,
    CustomerRepository>();

// Service registration
builder.Services.AddScoped<ICustomerService,
    CustomerService>();

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

app.UseHttpsRedirection();

app.UseAuthorization();

app.MapControllers();

app.Run();