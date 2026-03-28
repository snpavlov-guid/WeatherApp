using System.Globalization;
using System.Text.Json;
using Microsoft.Extensions.Options;
using WeatherApi.Models;

namespace WeatherApi.Services;

/// <summary>
/// Запросы к api.weatherapi.com и передача ответа в маппер.
/// </summary>
public class WeatherService(HttpClient httpClient, IOptions<WeatherApiSettings> options, WeatherApiMapper mapper) : IWeatherService
{
    private const string ApiPathTemplate = "forecast.json?key={key}&q={city}&days={days}&aqi=no&alerts=no";
    private const string MoscowQuery = "Moscow";

    public Task<WeatherData> GetMoskvaWeatherAsync(int days, CancellationToken cancellationToken = default) =>
        GetWeatherAsync(MoscowQuery, days, cancellationToken);

    public async Task<WeatherData> GetWeatherAsync(string city, int days, CancellationToken cancellationToken = default)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(city);

        days = Math.Clamp(days, 1, 14);
        var settings = options.Value;
        if (string.IsNullOrWhiteSpace(settings.Key))
            throw new InvalidOperationException(
                $"В конфигурации не задан ключ API погоды ({WeatherApiSettings.SectionName}:Key).");

        var relativeUri = ApiPathTemplate
            .Replace("{key}", Uri.EscapeDataString(settings.Key), StringComparison.Ordinal)
            .Replace("{city}", Uri.EscapeDataString(city.Trim()), StringComparison.Ordinal)
            .Replace("{days}", days.ToString(CultureInfo.InvariantCulture), StringComparison.Ordinal);

        using var response = await httpClient.GetAsync(relativeUri, cancellationToken).ConfigureAwait(false);
        using var stream = await response.Content.ReadAsStreamAsync(cancellationToken).ConfigureAwait(false);
        using var doc = await JsonDocument.ParseAsync(stream, cancellationToken: cancellationToken).ConfigureAwait(false);
        var root = doc.RootElement;

        var content = doc.ToString();

        if (root.TryGetProperty("error", out var error))
        {
            var message = error.TryGetProperty("message", out var msgEl)
                ? msgEl.GetString()
                : error.GetRawText();
            throw new InvalidOperationException(message ?? "Служба погоды вернула ошибку без текста сообщения.");
        }

        response.EnsureSuccessStatusCode();

        return mapper.MapToWeatherData(root);
    }
}
