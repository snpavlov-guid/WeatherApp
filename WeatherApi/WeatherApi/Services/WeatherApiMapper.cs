using System.Globalization;
using System.Text.Json;
using WeatherApi.Models;

namespace WeatherApi.Services;

/// <summary>
/// Преобразование сырого JSON ответа WeatherAPI в модели приложения.
/// </summary>
public class WeatherApiMapper
{
    private static readonly string[] DateTimeFormats = ["yyyy-MM-dd HH:mm", "yyyy-MM-dd H:mm"];

    /// <summary>
    /// Строит <see cref="WeatherData"/> из корневого элемента JSON.
    /// </summary>
    public WeatherData MapToWeatherData(JsonElement root)
    {
        if (!root.TryGetProperty("current", out var current))
            throw new InvalidOperationException("В ответе API отсутствует объект «current».");

        var currentItem = MapCurrentItem(current);

        WeatherDayItem[]? forecast = null;
        if (root.TryGetProperty("forecast", out var forecastEl)
            && forecastEl.TryGetProperty("forecastday", out var daysEl)
            && daysEl.ValueKind == JsonValueKind.Array)
        {
            var list = new List<WeatherDayItem>();
            foreach (var dayNode in daysEl.EnumerateArray())
                list.Add(MapForecastDay(dayNode));

            forecast = list.Count > 0 ? list.ToArray() : null;
        }

        return new WeatherData { Current = currentItem, Forecast = forecast };
    }

    private static WeatherItem MapCurrentItem(JsonElement current)
    {
        if (!current.TryGetProperty("last_updated", out var updatedEl))
            throw new InvalidOperationException("В текущей погоде отсутствует поле «last_updated».");

        var updated = updatedEl.GetString()
            ?? throw new InvalidOperationException("Поле «last_updated» текущей погоды пустое.");

        if (!DateTime.TryParseExact(updated, DateTimeFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var localDt))
            throw new InvalidOperationException($"Нераспознанный формат «last_updated»: {updated}");

        var date = DateOnly.FromDateTime(localDt);
        var time = TimeOnly.FromDateTime(localDt);

        return new WeatherItem
        {
            Date = date,
            Time = time,
            TemperatureC = GetDouble(current, "temp_c"),
            TemperatureF = GetDouble(current, "temp_f"),
            IsDay = GetBool01(current, "is_day"),
            ConditionText = GetConditionText(current),
            ConditionCode = GetConditionCode(current),
            ConditionImage = GetConditionIconUrl(current),
        };
    }

    private static WeatherDayItem MapForecastDay(JsonElement forecastDay)
    {
        if (!forecastDay.TryGetProperty("date", out var dateEl))
            throw new InvalidOperationException("В элементе прогноза отсутствует поле «date».");

        var dateStr = dateEl.GetString()
            ?? throw new InvalidOperationException("Поле «date» элемента прогноза пустое.");

        if (!DateOnly.TryParse(dateStr, CultureInfo.InvariantCulture, DateTimeStyles.None, out var date))
            throw new InvalidOperationException($"Нераспознанная дата прогноза: {dateStr}");

        if (!forecastDay.TryGetProperty("day", out var dayEl))
            throw new InvalidOperationException("В элементе прогноза отсутствует объект «day».");

        // Суточный агрегат: дата на полночь; температура — средние за день (avgtemp_c / avgtemp_f) из API.
        var dayItem = new WeatherItem
        {
            Date = date,
            Time = new TimeOnly(0, 0, 0),
            TemperatureC = GetDouble(dayEl, "avgtemp_c"),
            TemperatureF = GetDouble(dayEl, "avgtemp_f"),
            IsDay = true,
            ConditionText = GetConditionText(dayEl),
            ConditionCode = GetConditionCode(dayEl),
            ConditionImage = GetConditionIconUrl(dayEl),
        };

        WeatherItem[]? hours = null;
        if (forecastDay.TryGetProperty("hour", out var hoursEl) && hoursEl.ValueKind == JsonValueKind.Array)
        {
            var hourList = new List<WeatherItem>();
            foreach (var h in hoursEl.EnumerateArray())
                hourList.Add(MapHourItem(h));

            hours = hourList.Count > 0 ? hourList.ToArray() : null;
        }

        return new WeatherDayItem { Day = dayItem, Hours = hours };
    }

    private static WeatherItem MapHourItem(JsonElement hour)
    {
        if (!hour.TryGetProperty("time", out var timeEl))
            throw new InvalidOperationException("В почасовой записи отсутствует поле «time».");

        var timeStr = timeEl.GetString()
            ?? throw new InvalidOperationException("Поле «time» почасовой записи пустое.");

        if (!DateTime.TryParseExact(timeStr, DateTimeFormats, CultureInfo.InvariantCulture, DateTimeStyles.None, out var dt))
            throw new InvalidOperationException($"Нераспознанный формат времени в «time»: {timeStr}");

        return new WeatherItem
        {
            Date = DateOnly.FromDateTime(dt),
            Time = TimeOnly.FromDateTime(dt),
            TemperatureC = GetDouble(hour, "temp_c"),
            TemperatureF = GetDouble(hour, "temp_f"),
            IsDay = GetBool01(hour, "is_day"),
            ConditionText = GetConditionText(hour),
            ConditionCode = GetConditionCode(hour),
            ConditionImage = GetConditionIconUrl(hour),
        };
    }

    private static double GetDouble(JsonElement parent, string name)
    {
        if (!parent.TryGetProperty(name, out var el))
            return 0;

        return el.ValueKind switch
        {
            JsonValueKind.Number => el.GetDouble(),
            JsonValueKind.String => double.TryParse(el.GetString(), CultureInfo.InvariantCulture, out var d) ? d : 0,
            _ => 0,
        };
    }

    private static bool GetBool01(JsonElement parent, string name)
    {
        if (!parent.TryGetProperty(name, out var el))
            return false;

        return el.ValueKind switch
        {
            JsonValueKind.True => true,
            JsonValueKind.False => false,
            JsonValueKind.Number => el.GetInt32() != 0,
            JsonValueKind.String => el.GetString() is { } s && (s == "1" || s.Equals("true", StringComparison.OrdinalIgnoreCase)),
            _ => false,
        };
    }

    private static string? GetConditionText(JsonElement parent)
    {
        if (!parent.TryGetProperty("condition", out var cond))
            return null;

        return cond.TryGetProperty("text", out var t) ? t.GetString() : null;
    }

    private static string? GetConditionCode(JsonElement parent)
    {
        if (!parent.TryGetProperty("condition", out var cond) || !cond.TryGetProperty("code", out var code))
            return null;

        return code.ValueKind switch
        {
            JsonValueKind.Number => code.GetRawText(),
            JsonValueKind.String => code.GetString(),
            _ => code.GetRawText(),
        };
    }

    private static string? GetConditionIconUrl(JsonElement parent)
    {
        if (!parent.TryGetProperty("condition", out var cond) || !cond.TryGetProperty("icon", out var icon))
            return null;

        var s = icon.GetString();
        if (string.IsNullOrEmpty(s))
            return s;

        return s.StartsWith("//", StringComparison.Ordinal) ? "https:" + s : s;
    }
}
