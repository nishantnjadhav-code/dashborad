import React, { useState, useEffect } from 'react'
import SensorCards from '../components/SensorCard'
import WeatherCard from '../components/WeatherCard'
import Charts from '../components/Charts'
import Alerts from '../components/Alerts'
import Recommendation from '../components/Recommendation'
import { Activity, RefreshCw } from 'lucide-react'

const Dashboard = () => {
  const [sensorData, setSensorData] = useState({
    soilMoisture: 65,
    temperature: 28,
    humidity: 55,
    airQuality: 82
  })
  const [isLoading, setIsLoading] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(new Date())

  const fetchSensorData = () => {
    setIsLoading(true)
    // Simulate API call
    setTimeout(() => {
      setSensorData({
        soilMoisture: Math.floor(Math.random() * 40) + 40,
        temperature: Math.floor(Math.random() * 15) + 20,
        humidity: Math.floor(Math.random() * 40) + 40,
        airQuality: Math.floor(Math.random() * 30) + 60
      })
      setLastUpdate(new Date())
      setIsLoading(false)
    }, 1000)
  }

  useEffect(() => {
    fetchSensorData()
    const interval = setInterval(fetchSensorData, 30000)
    return () => clearInterval(interval)
  }, [])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">Dashboard</h1>
          <p className="text-gray-600">Real-time sensor monitoring and analytics</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            Last update: {lastUpdate.toLocaleTimeString()}
          </span>
          <button
            onClick={fetchSensorData}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-all disabled:opacity-50"
          >
            <RefreshCw size={18} className={isLoading ? 'animate-spin' : ''} />
            Refresh
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <SensorCards sensorData={sensorData} />
        </div>
        <div>
          <WeatherCard />
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Charts sensorData={sensorData} />
        <div>
          <Alerts sensorData={sensorData} />
          <Recommendation sensorData={sensorData} />
        </div>
      </div>

      <div className="mt-8 bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">System Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {['Sensors', 'Database', 'AI Engine', 'Weather API'].map((system) => (
            <div key={system} className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <span className="font-medium">{system}</span>
              <span className="text-xs text-green-600 ml-auto">Online</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Dashboard