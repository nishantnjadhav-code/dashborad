import axios from "axios";

const WEATHER_API_KEY = import.meta.env.VITE_WEATHER_API_KEY;

// Default Location (Solapur, Maharashtra)
const DEFAULT_LAT = 17.6599;
const DEFAULT_LON = 75.9064;

// Current Weather
export const fetchWeatherData = async (
  lat = DEFAULT_LAT,
  lon = DEFAULT_LON
) => {
  try {
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/weather",
      {
        params: {
          lat,
          lon,
          appid: WEATHER_API_KEY,
          units: "metric",
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Weather Error:", error);
    return null;
  }
};

// 5 Forecast Records
export const fetchWeatherForecast = async (
  lat = DEFAULT_LAT,
  lon = DEFAULT_LON
) => {
  try {
    const response = await axios.get(
      "https://api.openweathermap.org/data/2.5/forecast",
      {
        params: {
          lat,
          lon,
          appid: brmmSWk8G04YtyKolVhy9zbLe2H6RVlZ,
          units: "metric",
          cnt: 5,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Forecast Error:", error);
    return null;
  }
};