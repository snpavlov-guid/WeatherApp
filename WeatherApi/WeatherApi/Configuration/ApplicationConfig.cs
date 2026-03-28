using Microsoft.Extensions.Options;
using WeatherApi.Models;
using WeatherApi.Services;

namespace WeatherApi.Configuration;

public static class ApplicationConfig
{
    public static IServiceCollection AddApplicationServices(
           this IServiceCollection services,
           IConfiguration configuration)
    {
        services.Configure<WeatherApiSettings>(
            configuration.GetSection(WeatherApiSettings.SectionName));

        services.AddSingleton<WeatherApiMapper>();

        services.AddHttpClient<WeatherService>((sp, client) =>
        {
            var url = sp.GetRequiredService<IOptions<WeatherApiSettings>>().Value.Url;
            if (string.IsNullOrWhiteSpace(url))
                throw new InvalidOperationException(
                    $"В конфигурации не задан базовый URL API погоды ({WeatherApiSettings.SectionName}:Url).");

            client.BaseAddress = new Uri(url.TrimEnd('/') + "/", UriKind.Absolute);
            client.Timeout = TimeSpan.FromSeconds(60);
        });

        services.AddScoped<IWeatherService>(sp => sp.GetRequiredService<WeatherService>());

        return services;
    }
}
