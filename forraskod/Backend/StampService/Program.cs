using MySqlConnector;
using Microsoft.AspNetCore.Mvc;


namespace StampService
{
    public class Program
    {
        public static string? salt;
        public static string? connString;
        
        public static void Main(string[] args)
        {
            var builder = WebApplication.CreateBuilder(args);
            salt = builder.Configuration["STAMPSettings:SALT"];
            connString = builder.Configuration.GetConnectionString("DefaultConnection");


            // appsetting json-ban megadott mysql kapcsolat registrálása
            builder.Services.AddMySqlDataSource(connString);

            // Add services to the container.
             builder.Services.AddControllers();
         //    builder.Services.AddControllersWithViews();
            // Learn more about configuring OpenAPI at https://aka.ms/aspnet/openapi
            builder.Services.AddOpenApi();
            
            var app = builder.Build();
            // Configure the HTTP request pipeline.
            if (app.Environment.IsDevelopment())
            {
                app.MapOpenApi();
            }

            app.UseHttpsRedirection();
            app.UseAuthorization();
            app.MapControllers();
            app.Run();
        }
    }
}
