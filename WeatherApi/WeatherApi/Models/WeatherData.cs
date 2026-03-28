namespace WeatherApi.Models;

public class WeatherData
{
    public required WeatherItem Current { get; set; }

    public WeatherDayItem[]? Forecast { get; set; }
}

public class WeatherDayItem
{
    public required WeatherItem Day { get; set; }

    public WeatherItem[]? Hours { get; set; }
}

public class WeatherItem
{
    public DateOnly Date { get; set; }
    public TimeOnly Time { get; set; }

    public double TemperatureC { get; set; }
    public double TemperatureF { get; set; }

    public bool IsDay { get; set; }

    public string? ConditionText { get; set; }
    public string? ConditionCode { get; set; }
    public string? ConditionImage { get; set; }
}