using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
namespace StampService
{
public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        // 1. Hiba naplózása
        _logger.LogError(exception, "Váratlan hiba történt: {Message}", exception.Message);

        // 2. Egységes válasz (ProblemDetails) összeállítása
        var problemDetails = new ProblemDetails
        {
            Status = StatusCodes.Status500InternalServerError,
            Title = "Szerverhiba történt",
            Detail = "Kérjük, próbálja újra később." // Éles környezetben ne adj ki érzékeny részleteket!
        };

        // Specifikus kivételek eltérő státuszkóddal kezelhetők
        if (exception is UnauthorizedAccessException)
        {
            problemDetails.Status = StatusCodes.Status401Unauthorized;
            problemDetails.Title = "Jogosulatlan hozzáférés";
        }

        httpContext.Response.StatusCode = problemDetails.Status.Value;
        await httpContext.Response.WriteAsJsonAsync(problemDetails, cancellationToken);

        // Visszatérési érték: true, ha a hibát sikeresen kezeltük
        return true;
    }
}
}