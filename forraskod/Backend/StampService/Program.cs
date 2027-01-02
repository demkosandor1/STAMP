using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using MySqlConnector;
using Serilog;
using System.Runtime.CompilerServices;
// using Scalar.AspNetCore;
using System.Text;

namespace StampService;

public class Program
{
  public static string SALT { get; private set; } = string.Empty;
  public static bool TESZT { get; private set; } = false;
//  public static int? @SHOP_ID { get; private set; } = 1;
  public static void Main(string[] args)
  {
    try
    {
      TESZT = File.Exists("./obj/teszt.txt") || File.Exists("./obj/test.txt");
      Console.WriteLine(  $"teszt {TESZT}");
      var builder = WebApplication.CreateBuilder(args);
      Log.Logger = new LoggerConfiguration()
         .MinimumLevel.Information()
         .WriteTo.Console()
         .WriteTo.File("logs/log-.txt", rollingInterval: RollingInterval.Day)
         .CreateLogger();

      // Add services to the container.
      builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
      builder.Services.AddProblemDetails();
      //@SHOP_ID = builder.Configuration.GetValue<int>("@SHOP_ID"); ;
      //Console.WriteLine($" @SHOP_ID= {@SHOP_ID}");

      builder.Services.AddControllers();
      builder.Services.AddEndpointsApiExplorer();
      // builder.Services.AddOpenApi(); // conflicts with swagger
      builder.Services.AddSwaggerGen();

      // JWT Hitelesítés regisztrálása
      var jwtKey = builder.Configuration["Jwt:Key"]!;
      SALT = builder.Configuration["SALT"]!;
      // Console.WriteLine(SALT);
      builder.Services.AddCors(options =>
      {
        options.AddPolicy("AllowLocalAndDev", policy =>
        {
          policy.SetIsOriginAllowed(origin =>
          {
            if (origin == "null") return true; // <-- EZ KELL A FILE:/// MEGNYITÁSHOZ
            if (string.IsNullOrWhiteSpace(origin)) return false;
            var host = new Uri(origin).Host;
            return host == "localhost"
                || host == "127.0.0.1"
                || host.StartsWith("192.168.");
          })
          .AllowAnyHeader()
          .AllowAnyMethod()
          .AllowCredentials();
        });
      });
      builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
      .AddJwtBearer(options =>
      {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new TokenValidationParameters
        {
          ValidateIssuer = true,
          ValidateAudience = true,
          ValidateLifetime = true,
          ValidateIssuerSigningKey = true,
          ValidIssuer = builder.Configuration["Jwt:Issuer"],
          ValidAudience = builder.Configuration["Jwt:Audience"],
          IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey))
          //NameClaimType = "token_usr_name" // <-- Opcionális: így a User.Identity.Name is működik
        };
      });
     
      builder.Services.AddAuthorization();
      var app = builder.Build();
      if (app.Environment.IsDevelopment())
      {
        // app.MapOpenApi();
        // app.MapScalarApiReference();
      
      }
      app.UseSwagger();
      app.UseSwaggerUI();
      app.UseSwaggerUI(options =>
      {
        options.SwaggerEndpoint("/swagger/v1/swagger.json", "StampService v1");
        options.RoutePrefix = string.Empty; // Serves Swagger UI at https://localhost:7231/
      });
 
      Console.WriteLine($"hello from program.cs ");
      app.UseExceptionHandler();
      // app.UseHttpsRedirection(); 
      
      app.UseCors("AllowLocalAndDev"); //app.UseCors("AllowFrontend");
      app.UseAuthentication();
      app.UseAuthorization();
      app.MapControllers();
      app.MapGet("/ping", () => Results.Ok(new { Status = "Healthy" }))
      .WithName("GetPing");


      app.Run();

    }
    catch (Exception ex)
    { Log.Fatal(ex, "Az alkalmazás indítása sikertelen volt."); }
    finally
    {
      //   Log.CloseAndFlush();
    }
  }

}
