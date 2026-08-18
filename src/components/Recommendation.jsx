import React, { useState, useEffect } from 'react'
import { Lightbulb, Droplets, Cloud, Thermometer, Wind } from "lucide-react";

const Recommendation = ({ sensorData }) => {
  const [recommendations, setRecommendations] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    if (sensorData) {
      generateRecommendations();
    }
  }, [sensorData]);

  const generateRecommendations = () => {
    setIsLoading(true)
    const recs = []

    // Soil Moisture
    if (sensorData.soilMoisture > 3500) {
      recs.push({
        id: "soil-high",
        icon: Droplets,
        title: "🚨 Urgent Irrigation Needed",
        description: "Soil is very dry. Start irrigation immediately.",
        priority: "high",
        color: "text-red-600 bg-red-50",
      })
    } else if (sensorData.soilMoisture > 2000) {
      recs.push({
        id: "soil-medium",
        icon: Droplets,
        title: "💧 Irrigation Recommended",
        description: "Soil moisture is moderate. Irrigation is recommended.",
        priority: "medium",
        color: "text-yellow-600 bg-yellow-50",
      })
    } else {
      recs.push({
        id: "soil-good",
        icon: Droplets,
        title: "✅ Soil Moisture Good",
        description: "No irrigation is needed.",
        priority: "low",
        color: "text-green-600 bg-green-50",
      })
    }

    // Temperature
    if (sensorData.temperature >= 35) {
      recs.push({
        id: "temp-high",
        icon: Thermometer,
        title: "🔥 High Temperature",
        description: "Temperature is too high.",
        priority: "high",
        color: "text-red-600 bg-red-50",
      })
    } else if (sensorData.temperature >= 30) {
      recs.push({
        id: "temp-medium",
        icon: Thermometer,
        title: "🌡 Warm Temperature",
        description: "Monitor crop temperature.",
        priority: "medium",
        color: "text-yellow-600 bg-yellow-50",
      })
    } else {
      recs.push({
        id: "temp-good",
        icon: Thermometer,
        title: "✅ Temperature Normal",
        description: "Temperature is in the ideal range.",
        priority: "low",
        color: "text-green-600 bg-green-50",
      })
    }

    // Humidity
    if (sensorData.humidity >= 80) {
      recs.push({
        id: "hum-high",
        icon: Cloud,
        title: "💦 High Humidity",
        description: "High humidity may cause fungal diseases.",
        priority: "medium",
        color: "text-yellow-600 bg-yellow-50",
      })
    } else if (sensorData.humidity >= 40) {
      recs.push({
        id: "hum-good",
        icon: Cloud,
        title: "✅ Humidity Normal",
        description: "Humidity is within the ideal range.",
        priority: "low",
        color: "text-green-600 bg-green-50",
      })
    } else {
      recs.push({
        id: "hum-low",
        icon: Cloud,
        title: "⚠ Low Humidity",
        description: "Humidity is low. Increase irrigation.",
        priority: "high",
        color: "text-red-600 bg-red-50",
      })
    }

    // Air Quality
    if (sensorData.airQuality > 3000) {
      recs.push({
        id: "air-high",
        icon: Wind,
        title: "🚨 Poor Air Quality",
        description: "Air quality is poor.",
        priority: "high",
        color: "text-red-600 bg-red-50",
      })
    } else if (sensorData.airQuality > 1500) {
      recs.push({
        id: "air-medium",
        icon: Wind,
        title: "⚠ Moderate Air Quality",
        description: "Air quality is moderate.",
        priority: "medium",
        color: "text-yellow-600 bg-yellow-50",
      })
    } else {
      recs.push({
        id: "air-good",
        icon: Wind,
        title: "✅ Air Quality Good",
        description: "Air quality is healthy.",
        priority: "low",
        color: "text-green-600 bg-green-50",
      })
    }

    setTimeout(() => {
      setRecommendations(recs);
      setIsLoading(false);
    }, 500);
  }

  if (!sensorData) {
    return (
      <div className="bg-white rounded-xl shadow-lg p-6 mt-4 text-center">
        <h3 className="text-xl font-bold mb-3">
          🤖 AI Recommendations
        </h3>

        <p className="text-gray-500">
          Loading AI recommendations...
        </p>
      </div>
    )
  }

  return (
    <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-xl shadow-lg p-6 mt-4">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-purple-600 rounded-lg">
          <Lightbulb className="text-white" size={24} />
        </div>
        <h3 className="text-xl font-bold text-gray-800">🤖 AI Recommendations</h3>
        <span className="ml-auto text-xs text-gray-500 bg-white px-2 py-1 rounded-full">
          Powered by AI
        </span>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
        </div>
      ) : (
        <div className="space-y-3">
          {recommendations.map((rec) => {
            const Icon = rec.icon
            return (
              <div
                key={rec.id}
                className={`p-4 rounded-xl ${rec.color} border border-opacity-20 transition-all hover:shadow-md`}
              >
                <div className="flex items-start gap-3">
                  <div className="p-2 bg-white rounded-lg shadow-sm">
                    <Icon size={20} className={rec.color.split(' ')[0]} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold">{rec.title}</h4>
                      {rec.priority === 'high' && (
                        <span className="bg-red-500 text-white text-xs px-2 py-0.5 rounded-full animate-pulse">
                          Urgent
                        </span>
                      )}
                    </div>
                    <p className="text-sm opacity-90 mt-1">{rec.description}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <span className={`text-xs px-2 py-0.5 rounded-full ${
                        rec.priority === 'high' ? 'bg-red-100 text-red-600' :
                        rec.priority === 'medium' ? 'bg-yellow-100 text-yellow-600' :
                        'bg-green-100 text-green-600'
                      }`}>
                        {rec.priority.toUpperCase()} Priority
                      </span>
                      <span className="text-xs text-gray-500">
                        Updated: {new Date().toLocaleTimeString()}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-gray-200/50">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span>⚠️ Recommendations based on real-time sensor data</span>
          <button className="text-purple-600 hover:text-purple-700 font-medium">
            View All
          </button>
        </div>
      </div>
    </div>
  )
}

export default Recommendation