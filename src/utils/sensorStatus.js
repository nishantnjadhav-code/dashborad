export const getSensorStatus = (value, type) => {
  const thresholds = {
    soilMoisture: { good: 50, warning: 30 },
    temperature: { good: 30, warning: 35 },
    humidity: { good: 70, warning: 80 },
    airQuality: { good: 80, warning: 50 }
  }

  const threshold = thresholds[type]
  if (!threshold) return { status: 'unknown', color: 'gray' }

  if (value >= threshold.good) {
    return { status: 'good', color: 'green', label: 'Optimal' }
  } else if (value >= threshold.warning) {
    return { status: 'warning', color: 'yellow', label: 'Moderate' }
  } else {
    return { status: 'critical', color: 'red', label: 'Critical' }
  }
}

export const getStatusColor = (status) => {
  const colors = {
    good: 'bg-green-500',
    warning: 'bg-yellow-500',
    critical: 'bg-red-500',
    unknown: 'bg-gray-500'
  }
  return colors[status] || colors.unknown
}