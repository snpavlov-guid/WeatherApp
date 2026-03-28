namespace WeatherApi.Models;

/// <summary>
/// Параметры подключения к api.weatherapi.com (секция конфигурации WeatherApiSettings).
/// </summary>
public class WeatherApiSettings
{
    public const string SectionName = "WeatherApiSettings";

    public string Url { get; set; } = string.Empty;

    public string Key { get; set; } = string.Empty;
}
