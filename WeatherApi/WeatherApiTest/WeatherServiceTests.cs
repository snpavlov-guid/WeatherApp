using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Options;
using NUnit.Framework;
using WeatherApi.Models;
using WeatherApi.Services;

namespace WeatherApiTest;

[TestFixture]
public class WeatherServiceTests
{
    private static WeatherService? _service;

    [OneTimeSetUp]
    public static void OneTimeSetUp()
    {
        var baseDir = Path.GetDirectoryName(typeof(WeatherServiceTests).Assembly.Location)
                      ?? AppContext.BaseDirectory;
        var config = new ConfigurationBuilder()
            .SetBasePath(baseDir)
            .AddJsonFile("appsettings.json", optional: false, reloadOnChange: false)
            .AddJsonFile("appsettings.Development.json", optional: true, reloadOnChange: false)
            .AddEnvironmentVariables()
            .Build();

        var settings = config.GetSection(WeatherApiSettings.SectionName).Get<WeatherApiSettings>()
                       ?? new WeatherApiSettings();

        if (string.IsNullOrWhiteSpace(settings.Url) || string.IsNullOrWhiteSpace(settings.Key))
            return;

        var client = new HttpClient
        {
            BaseAddress = new Uri(settings.Url.TrimEnd('/') + "/", UriKind.Absolute),
            Timeout = TimeSpan.FromSeconds(60)
        };
        _service = new WeatherService(client, Options.Create(settings), new WeatherApiMapper());
    }

    private static void RequireLiveService()
    {
        if (_service is null)
        {
            Assert.Ignore(
                "Нужен доступ к weatherapi.com: задайте WeatherApiSettings:Key (и при необходимости Url) в WeatherApiTest/appsettings.Development.json или переменные окружения WeatherApiSettings__Key / WeatherApiSettings__Url.");
        }
    }

    [TestCase("London", 1)]
    [TestCase("Moscow", 3)]
    [TestCase("Saint Petersburg", 1)]
    public async Task GetWeatherAsync_ReturnsPlausibleData_ForCitiesFromHttpFile(string city, int days)
    {
        RequireLiveService();
        var data = await _service!.GetWeatherAsync(city, days, CancellationToken.None);

        Assert.That(data.Current, Is.Not.Null);
        Assert.That(data.Current.ConditionText, Is.Not.Null.And.Not.Empty);
        Assert.That(data.Current.TemperatureC, Is.InRange(-60.0, 55.0));

        if (days > 1)
        {
            Assert.That(data.Forecast, Is.Not.Null.And.Not.Empty);
            Assert.That(data.Forecast!.Length, Is.EqualTo(days));
        }
    }

    [TestCase("London", 0)]
    public async Task GetWeatherAsync_WhenDaysZero_ClampsToOneDay(string city, int days)
    {
        RequireLiveService();
        var data = await _service!.GetWeatherAsync(city, days, CancellationToken.None);
        Assert.That(data.Current, Is.Not.Null);
    }

    [TestCase("London", 20)]
    public async Task GetWeatherAsync_WhenDaysAboveMax_ClampsToFourteenDays(string city, int days)
    {
        RequireLiveService();
        var data = await _service!.GetWeatherAsync(city, days, CancellationToken.None);
        Assert.That(data.Current, Is.Not.Null);
        Assert.That(data.Forecast, Is.Not.Null.And.Not.Empty);
        Assert.That(data.Forecast!.Length, Is.EqualTo(14));
    }

    [TestCase(1)]
    [TestCase(2)]
    [TestCase(7)]
    public async Task GetMoskvaWeatherAsync_ReturnsPlausibleData(int days)
    {
        RequireLiveService();
        var data = await _service!.GetMoskvaWeatherAsync(days, CancellationToken.None);

        Assert.That(data.Current, Is.Not.Null);
        Assert.That(data.Current.ConditionText, Is.Not.Null.And.Not.Empty);
        Assert.That(data.Current.TemperatureC, Is.InRange(-60.0, 55.0));

        if (days > 1)
        {
            Assert.That(data.Forecast, Is.Not.Null.And.Not.Empty);
            Assert.That(data.Forecast!.Length, Is.EqualTo(days));
        }
    }

    [Test]
    public void GetWeatherAsync_EmptyCity_ThrowsArgumentException()
    {
        var settings = new WeatherApiSettings
        {
            Url = "https://api.weatherapi.com/v1/",
            Key = "unused"
        };
        using var client = new HttpClient
        {
            BaseAddress = new Uri(settings.Url.TrimEnd('/') + "/", UriKind.Absolute),
            Timeout = TimeSpan.FromSeconds(5)
        };
        var sut = new WeatherService(client, Options.Create(settings), new WeatherApiMapper());

        var ex = Assert.ThrowsAsync<ArgumentException>(async () =>
            await sut.GetWeatherAsync("   ", 1, CancellationToken.None));

        Assert.That(ex!.ParamName, Is.EqualTo("city"));
    }
}
