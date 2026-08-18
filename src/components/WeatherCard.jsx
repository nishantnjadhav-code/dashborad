import React, { useState, useEffect } from 'react'
import { Cloud, Sun, CloudRain, CloudSnow, Wind, Droplets, Thermometer } from 'lucide-react'

const WeatherCard = () => {
  const [weather, setWeather] = useState({
    temp: 28,
    condition: 'Partly Cloudy',
    humidity: 65,
    windSpeed: 12,
    forecast: 'Sunny',
    icon: 'cloud'
  })

  const getWeatherIcon = (condition) => {
    const icons = {
      sunny: Sun,
      cloudy: Cloud,
      rainy: CloudRain,
      snowy: CloudSnow,
      windy: Wind
    }
    return icons[condition] || Sun
  }

  const WeatherIcon = getWeatherIcon(weather.icon)

  return (
    <div className="bg-gradient-to-br from-blue-400 to-blue-600 rounded-xl shadow-lg p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">🌤 Weather</h3>
        <span className="text-xs bg-white/20 px-2 py-1 rounded-full">Updated</span>
      </div>
      
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <WeatherIcon size={40} />
            <span className="text-4xl font-bold">{weather.temp}°C</span>
          </div>
          <p className="text-sm opacity-90 mt-1">{weather.condition}</p>
        </div>
        <div className="text-right">
          <div className="flex items-center gap-2 justify-end">
            <Droplets size={16} />
            <span>{weather.humidity}%</span>
          </div>
          <div className="flex items-center gap-2 justify-end mt-1">
            <Wind size={16} />
            <span>{weather.windSpeed} km/h</span>
          </div>
        </div>
      </div>
      
      <div className="mt-4 pt-4 border-t border-white/20">
        <p className="text-sm">Forecast: <span className="font-semibold">{weather.forecast}</span></p>
        <div className="flex gap-2 mt-2">
          {['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((day, i) => (
            <div key={i} className="flex-1 text-center text-xs bg-white/10 rounded p-1">
              <div>{day}</div>
              <div className="text-lg">☀️</div>
              <div>28°</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default WeatherCard