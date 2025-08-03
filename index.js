const weatherForm = document.getElementById("weather-form");
const cityInput = document.getElementById("city-input");
const weatherCard = document.getElementById("weather-card");
const loading = document.getElementById("loading");

const weatherIcons = {
  0: "☀️", // Clear
  1: "🌤️", // Mainly clear
  2: "⛅", // Partly cloudy
  3: "☁️", // Overcast
  45: "🌫️", // Fog
  48: "🌫️", // Depositing rime fog
  51: "🌦️", // Light drizzle
  61: "🌧️", // Light rain
  71: "🌨️", // Snow
  95: "⛈️", // Thunderstorm
  default: "🌡️",
};

weatherForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const city = cityInput.value.trim();
  if (!city) return;

  loading.style.display = "block";
  weatherCard.innerHTML = "";

  try {
    const geoRes = await fetch(
      `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
        city
      )}&count=1`
    );
    const geoData = await geoRes.json();

    if (!geoData.results || geoData.results.length === 0) {
      weatherCard.innerHTML = "<p>City not found.</p>";
      loading.style.display = "none";
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const weatherRes = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=relativehumidity_2m,apparent_temperature`
    );
    const weatherData = await weatherRes.json();
    const weather = weatherData.current_weather;

    const currentHour = new Date().getHours();
    const apparentTemp = weatherData.hourly.apparent_temperature[currentHour];
    const humidity = weatherData.hourly.relativehumidity_2m[currentHour];

    const icon = weatherIcons[weather.weathercode] || weatherIcons.default;

    weatherCard.innerHTML = `
      <div class="card">
        <h3>${name}, ${country}</h3>
        <div style="font-size: 48px">${icon}</div>
        <p><strong>Temperature:</strong> ${weather.temperature}°C</p>
        <p><strong>Feels Like:</strong> ${apparentTemp}°C</p>
        <p><strong>Humidity:</strong> ${humidity}%</p>
        <p><strong>Wind:</strong> 💨 ${weather.windspeed} km/h</p>
      </div>
    `;
  } catch (err) {
    weatherCard.innerHTML = "<p>Error fetching weather data.</p>";
  } finally {
    loading.style.display = "none";
  }
});
