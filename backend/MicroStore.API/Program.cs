using MicroStore.API.Data;
using Microsoft.EntityFrameworkCore;

var builder = WebApplication.CreateBuilder(args);

// --- 1. Add Services ---

// Add CORS services
// This allows your React frontend (running on a different port)
// to make API calls to this backend.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowReactApp",
        policy =>
        {
            policy.WithOrigins("http://localhost:5173") // URL of your React app
                  .AllowAnyHeader()
                  .AllowAnyMethod();
        });
});

// Add the DbContext for our database
// We are using an In-Memory database for simplicity.
// Later, you would swap this for AddDbContext<StoreContext>(opt => opt.UseNpgsql(...))
builder.Services.AddDbContext<StoreContext>(opt =>
    opt.UseInMemoryDatabase("MicroStoreDb"));

// Add services for API controllers
builder.Services.AddControllers();

// Add Swagger/OpenAPI for API documentation
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();


// --- 2. Build the App ---
var app = builder.Build();


// --- 3. Configure the HTTP Pipeline ---

// Configure for development environment
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();

    // This is a special trick to seed the in-memory database on startup
    using (var scope = app.Services.CreateScope())
    {
        var dbContext = scope.ServiceProvider.GetRequiredService<StoreContext>();
        dbContext.Database.EnsureCreated();
    }
}

app.UseHttpsRedirection();

// IMPORTANT: Use the CORS policy
app.UseCors("AllowReactApp");

app.UseAuthorization();

// Map the controllers (e.g., ProductsController)
app.MapControllers();

// --- 4. Run the App ---
app.Run();
