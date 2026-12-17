using Microsoft.AspNetCore.Authentication.Cookies;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OpenApi;
using MySqlConnector;
using Scalar.AspNetCore;
using Serilog;
namespace StampService
{
    public class Program
    {
        public static string? salt;
        //--- public static string? connString;

        public static void Main(string[] args)
        {
            Log.Logger = new LoggerConfiguration()
            .MinimumLevel.Information()
            .WriteTo.Console()
            .WriteTo.File("logs/log-.txt", rollingInterval: RollingInterval.Day)
            .CreateLogger();

            try
            {
                var builder = WebApplication.CreateBuilder(args);
                salt = builder.Configuration["STAMPSettings:SALT"];
                //--- connString = builder.Configuration.GetConnectionString("DefaultConnection");


                //--- appsetting json-ban megadott mysql kapcsolat registralasa
                //---   builder.Services.AddMySqlDataSource(connString);

                // services hazzadasa
                builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
                builder.Services.AddProblemDetails();

                builder.Services.AddControllers();
                builder.Services.AddEndpointsApiExplorer();
                builder.Services.AddOpenApi();
                /* utkozes corspolicy 
                   builder.Services.AddAuthentication(CookieAuthenticationDefaults.AuthenticationScheme)
                          .AddCookie(options =>
                   {
                       options.LoginPath = "/Login"; // atiranyiitas  ha nincs belepvw
                       options.ExpireTimeSpan = TimeSpan.FromHours(5); // Meddig maradjon benn
                   });
                */
                builder.Services.AddCors(options =>
                {
                    options.AddPolicy("AllowFrontend", policy =>
                    {
                        //  frontend   helyi címe
                        policy
                            /*       
                           .WithOrigins(
                            "http://192.168.1.83:5108",
                            "https://192.168.1.83:7231",
                            "http://127.0.0.1:5108",
                            "https://127.0.0.1:7231",
                            "http://localhost:5108", 
                            "https://localhost:7231")
                       */
                            .AllowAnyOrigin() //igy nem dob hibat
                            .AllowAnyHeader()
                            .AllowAnyMethod();
                    });
                });


                var app = builder.Build();
                if (app.Environment.IsDevelopment())
                {
                    app.MapOpenApi();
                    app.MapScalarApiReference();
                }
                Console.WriteLine("hello from program.cs");
                app.UseExceptionHandler();
                app.UseHttpsRedirection();
                app.UseCors("AllowFrontend");
                app.UseAuthentication();
                //  app.UseAuthorization(); // !!!  launchsettings.json"applicationUrl": "http://0.0.0.0:5271",
                app.MapControllers();
                app.MapGet("/ping", () => Results.Ok(new { Status = "Healthy" }))
                           .WithName("GetPing");

                app.Run();
            }


            catch (Exception ex)
            { Log.Fatal(ex, "Az alkalmazás indítása sikertelen volt."); }
            finally
            {
                Log.CloseAndFlush();
            }
        }
    }
}