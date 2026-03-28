using WeatherApi.Models;

namespace WeatherApi.Services;

public interface IWeatherService
{
    Task<WeatherData> GetWeatherAsync(string city, int days, CancellationToken cancellationToken = default);

    Task<WeatherData> GetMoskvaWeatherAsync(int days, CancellationToken cancellationToken = default);
}
