using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi.Models;
using WeatherApi.Models;
using WeatherApi.Services;

namespace WeatherApi.Api;

public static class WeatherApiMethods
{
    public static WebApplication MapWeatherApiMethods(this WebApplication app)
    {
        app.MapGet("/api/v1/weather/{city}", async (
            IWeatherService service,
            string city,
            int days = 1,
            CancellationToken cancellationToken = default) =>
            TypedResults.Ok(await service.GetWeatherAsync(city, days, cancellationToken).ConfigureAwait(false)))
        .WithName("GetWeather")
        .WithOpenApi(operation =>
        {
            operation.Summary = "Погода по городу";
            operation.Description = "Текущая погода и прогноз на указанное число дней (ограничение внешнего API: 1–14).";
            operation.Tags = new List<OpenApiTag> { new() { Name = "Weather" } };
            foreach (var p in operation.Parameters ?? [])
            {
                if (p.Name == "city")
                    p.Description = "Город или запрос к геокодеру (как в weatherapi.com).";
                else if (p.Name == "days")
                    p.Description = "Число дней прогноза (1–14).";
            }

            return operation;
        });

        app.MapGet("/api/v1/weather/moskva", async (
            IWeatherService service,
            int days = 1,
            CancellationToken cancellationToken = default) =>
            TypedResults.Ok(await service.GetMoskvaWeatherAsync(days, cancellationToken).ConfigureAwait(false)))
        .WithName("GetMoskvaWeather")
        .WithOpenApi(operation =>
        {
            operation.Summary = "Погода для Москвы";
            operation.Description = "Тот же прогноз, что и для города Moscow у внешнего API.";
            operation.Tags = new List<OpenApiTag> { new() { Name = "Weather" } };
            foreach (var p in operation.Parameters ?? [])
            {
                if (p.Name == "days")
                    p.Description = "Число дней прогноза (1–14).";
            }

            return operation;
        });

        return app;
    }
}
