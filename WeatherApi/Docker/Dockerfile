# syntax=docker/dockerfile:1

FROM mcr.microsoft.com/dotnet/sdk:9.0 AS build
WORKDIR /src

COPY WeatherApi/WeatherApi.csproj WeatherApi/
RUN dotnet restore WeatherApi/WeatherApi.csproj

COPY WeatherApi/ WeatherApi/
RUN dotnet publish WeatherApi/WeatherApi.csproj -c Release -o /app/publish --no-restore

FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS final
WORKDIR /app

COPY --from=build /app/publish .

ENV ASPNETCORE_URLS=http://+:8080
ENV WeatherApiSettings__Url=https://api.weatherapi.com/v1/
ENV WeatherApiSettings__Key=fa8b3df74d4042b9aa7135114252304

EXPOSE 8080

ENTRYPOINT ["dotnet", "WeatherApi.dll"]
