export const generateRecommendations = (sensorData) => {
  const recommendations = []

  // Soil Moisture
  if (sensorData.soilMoisture < 30) {
    recommendations.push({
      type: 'critical',
      message: 'Soil moisture is critically low. Immediate irrigation required.',
      action: 'Water for 30-40 minutes immediately.'
    })
  } else if (sensorData.soilMoisture < 50) {
    recommendations.push({
      type: 'warning',
      message: 'Soil moisture is decreasing. Consider irrigation soon.',
      action: 'Schedule irrigation within the next 4-6 hours.'
    })
  } else {
    recommendations.push({
      type: 'success',
      message: 'Soil moisture levels are optimal.',
      action: 'No irrigation needed at this time.'
    })
  }

  // Temperature
  if (sensorData.temperature > 35) {
    recommendations.push({
      type: 'critical',
      message: 'Temperature is too high. Risk of heat stress.',
      action: 'Provide shade and increase irrigation frequency.'
    })
  } else if (sensorData.temperature > 30) {
    recommendations.push({
      type: 'warning',
      message: 'Temperature is rising. Monitor crop health.',
      action: 'Consider afternoon irrigation to cool plants.'
    })
  }

  // Humidity
  if (sensorData.humidity > 80) {
    recommendations.push({
      type: 'warning',
      message: 'High humidity detected. Risk of fungal diseases.',
      action: 'Improve air circulation and monitor for diseases.'
    })
  } else if (sensorData.humidity < 30) {
    recommendations.push({
      type: 'warning',
      message: 'Low humidity may cause water stress.',
      action: 'Consider misting or increasing irrigation.'
    })
  }

  return recommendations
}