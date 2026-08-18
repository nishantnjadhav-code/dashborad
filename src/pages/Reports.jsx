import React, { useState, useEffect, useRef } from 'react'
import { 
  FileText, Download, Calendar, Filter, BarChart3, PieChart, 
  TrendingUp, Mail, Printer, Eye, RefreshCw, Clock, 
  CheckCircle, AlertCircle, Droplets, Thermometer, Wind,
  Leaf, Activity, Zap, CloudRain, Gauge, Search, 
  AlertTriangle, Upload, Share2, Star, Award, Brain,
  Waves, Sun, Cloud, Droplet, Wind as WindIcon
} from 'lucide-react'
import { Line, Bar, Doughnut } from 'react-chartjs-2'
import { jsPDF } from 'jspdf'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'

// Register ChartJS components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

// ThingSpeak API configuration
const THINGSPEAK_API = {
  CHANNEL_ID: '2888465',
  READ_API_KEY: '5VFH0F5WIYLIN4ES',
  BASE_URL: 'https://api.thingspeak.com/channels',
  FIELDS: {
    SOIL_MOISTURE: 1,
    TEMPERATURE: 2,
    HUMIDITY: 3,
    AIR_QUALITY: 4,
    WATER_USAGE: 5
  }
}

const Reports = () => {
  const [dateRange, setDateRange] = useState('week')
  const [reportType, setReportType] = useState('all')
  const [isGenerating, setIsGenerating] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedReport, setSelectedReport] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [sensorData, setSensorData] = useState({
    moisture: 0,
    temperature: 0,
    humidity: 0,
    airQuality: 0,
    waterUsage: 0,
    cropHealth: 0,
    aiStatus: 'Waiting for live data'
  })
  const [historyData, setHistoryData] = useState({
    labels: [],
    moisture: [],
    temperature: [],
    humidity: [],
    airQuality: [],
    waterUsage: []
  })
  const [lastThingSpeakUpdate, setLastThingSpeakUpdate] = useState('Waiting...')
  const [dataError, setDataError] = useState('')
  const [storedReports, setStoredReports] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('agrisense_reports') || '[]')
    } catch {
      return []
    }
  })
  const [alerts, setAlerts] = useState([
    { id: 1, type: 'warning', message: 'Temperature expected to increase tomorrow', time: '2 hours ago' },
    { id: 2, type: 'info', message: 'Soil moisture optimal for growth', time: '4 hours ago' },
    { id: 3, type: 'success', message: 'AI recommendations updated', time: '6 hours ago' }
  ])
  const [aiRecommendations, setAiRecommendations] = useState([
    { id: 1, title: 'Irrigation Adjustment', description: 'Reduce irrigation by 15% due to optimal soil moisture', priority: 'High' },
    { id: 2, title: 'Temperature Alert', description: 'Prepare for temperature increase tomorrow', priority: 'Medium' },
    { id: 3, title: 'Fertilizer Schedule', description: 'Apply organic fertilizer in 3 days', priority: 'Low' }
  ])

  // Fetch REAL data from ThingSpeak.
  // The values are mapped from fields configured above:
  // field1 = soil moisture, field2 = temperature, field3 = humidity,
  // field4 = air quality, field5 = water usage.
  const fetchThingSpeakData = async () => {
    try {
      setIsLoading(true)

      const url =
        `${THINGSPEAK_API.BASE_URL}/${THINGSPEAK_API.CHANNEL_ID}/feeds.json` +
        `?api_key=${THINGSPEAK_API.READ_API_KEY}&results=100`

      const response = await fetch(url, { cache: 'no-store' })

      if (!response.ok) {
        throw new Error(`ThingSpeak request failed: ${response.status}`)
      }

      const data = await response.json()

      if (!data?.feeds?.length) {
        throw new Error('ThingSpeak returned no feed data')
      }

      const feeds = data.feeds

      const labels = feeds.map((feed) => {
        const date = new Date(feed.created_at)
        return Number.isNaN(date.getTime())
          ? String(feed.entry_id ?? '')
          : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      })

      const toNumberArray = (fieldNumber) =>
        feeds.map((feed) => {
          const value = Number(feed[`field${fieldNumber}`])
          return Number.isFinite(value) ? value : null
        })

      const realHistory = {
        labels,
        moisture: toNumberArray(THINGSPEAK_API.FIELDS.SOIL_MOISTURE),
        temperature: toNumberArray(THINGSPEAK_API.FIELDS.TEMPERATURE),
        humidity: toNumberArray(THINGSPEAK_API.FIELDS.HUMIDITY),
        airQuality: toNumberArray(THINGSPEAK_API.FIELDS.AIR_QUALITY),
        waterUsage: toNumberArray(THINGSPEAK_API.FIELDS.WATER_USAGE)
      }

      setHistoryData(realHistory)
      updateLatestSensorData(realHistory, feeds[feeds.length - 1])

      const latest = feeds[feeds.length - 1]
      const latestTime = new Date(latest.created_at)

      setLastThingSpeakUpdate(
        Number.isNaN(latestTime.getTime())
          ? 'Unknown'
          : latestTime.toLocaleString()
      )

      setDataError('')
    } catch (error) {
      console.error('Error fetching ThingSpeak data:', error)
      setDataError(error.message || 'Unable to fetch ThingSpeak data')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchThingSpeakData()

    // Refresh real sensor data every 30 seconds.
    const interval = setInterval(fetchThingSpeakData, 30000)

    return () => clearInterval(interval)
  }, [])

  const average = (values) => {
    const valid = values.filter((value) => Number.isFinite(value))
    return valid.length
      ? valid.reduce((sum, value) => sum + value, 0) / valid.length
      : 0
  }

  const latestValue = (values, fallback = 0) => {
    for (let i = values.length - 1; i >= 0; i -= 1) {
      if (Number.isFinite(values[i])) return values[i]
    }
    return fallback
  }

  const updateLatestSensorData = (data, latestFeed = {}) => {
    const moisture = latestValue(data.moisture, 0)
    const temperature = latestValue(data.temperature, 0)
    const humidity = latestValue(data.humidity, 0)
    const airQuality = latestValue(data.airQuality, 0)
    const waterUsage = latestValue(data.waterUsage, 0)

    // Crop health is derived from the real latest sensor values.
    // It is not random/simulated.
    const moistureScore =
      moisture >= 40 && moisture <= 80 ? 100 : Math.max(0, 100 - Math.abs(moisture - 60) * 1.5)
    const temperatureScore =
      temperature >= 18 && temperature <= 35 ? 100 : Math.max(0, 100 - Math.abs(temperature - 27) * 3)
    const humidityScore =
      humidity >= 40 && humidity <= 85 ? 100 : Math.max(0, 100 - Math.abs(humidity - 65) * 1.2)
    const airQualityScore =
      airQuality <= 100 ? 100 : Math.max(0, 100 - (airQuality - 100) * 0.8)

    const cropHealth = Math.round(
      (moistureScore + temperatureScore + humidityScore + airQualityScore) / 4
    )

    setSensorData({
      moisture: Number(moisture.toFixed(1)),
      temperature: Number(temperature.toFixed(1)),
      humidity: Number(humidity.toFixed(1)),
      airQuality: Number(airQuality.toFixed(1)),
      waterUsage: Number(waterUsage.toFixed(1)),
      cropHealth,
      aiStatus:
        cropHealth >= 80 ? 'Healthy Crop' :
        cropHealth >= 60 ? 'Needs Attention' :
        'Critical'
    })
  }

  // Chart configurations
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: {
          color: '#94a3b8'
        }
      }
    },
    scales: {
      x: {
        grid: {
          color: 'rgba(255,255,255,0.05)'
        },
        ticks: {
          color: '#94a3b8'
        }
      },
      y: {
        grid: {
          color: 'rgba(255,255,255,0.05)'
        },
        ticks: {
          color: '#94a3b8'
        }
      }
    }
  }

  const createChartData = (label, data, color, borderColor) => ({
    labels: historyData.labels,
    datasets: [{
      label,
      data,
      borderColor,
      backgroundColor: color,
      fill: true,
      tension: 0.4,
      pointRadius: 3,
      pointBackgroundColor: borderColor
    }]
  })

  const reportTemplates = [
    {
      id: 'soil-moisture',
      title: 'Soil Moisture Analysis',
      type: 'Sensor Data',
      icon: Droplets,
      chart: 'line'
    },
    {
      id: 'temperature',
      title: 'Temperature Trends',
      type: 'Weather',
      icon: Thermometer,
      chart: 'line'
    },
    {
      id: 'ai-insights',
      title: 'AI Insights Report',
      type: 'AI Insights',
      icon: Brain,
      chart: 'doughnut'
    },
    {
      id: 'monthly-summary',
      title: 'Comprehensive Summary',
      type: 'Comprehensive',
      icon: Award,
      chart: 'bar'
    }
  ]

  const reports = storedReports.length
    ? storedReports
    : reportTemplates.map((template) => ({
        ...template,
        date: new Date().toISOString().slice(0, 10),
        size: 'Live',
        status: 'Ready'
      }))

  const stats = [
    {
      label: 'Total Reports',
      value: String(storedReports.length),
      icon: BarChart3,
      gradient: 'from-emerald-500 to-emerald-600'
    },
    {
      label: 'Generated Reports',
      value: String(storedReports.filter((report) => report.status === 'Generated').length),
      icon: CheckCircle,
      gradient: 'from-green-500 to-green-600'
    },
    {
      label: 'Live Sensors',
      value: '5',
      icon: RefreshCw,
      gradient: 'from-teal-500 to-teal-600'
    },
    {
      label: 'AI Insights',
      value: String(storedReports.filter((report) => report.type === 'AI Insights').length),
      icon: Brain,
      gradient: 'from-cyan-500 to-cyan-600'
    }
  ]

  const sensorCards = [
    {
      label: 'Soil Moisture',
      value: `${sensorData.moisture}%`,
      icon: Droplets,
      color: 'text-emerald-400',
      status: sensorData.moisture >= 40 && sensorData.moisture <= 80 ? 'Optimal' : 'Attention',
      change: `${average(historyData.moisture).toFixed(1)}% avg`
    },
    {
      label: 'Temperature',
      value: `${sensorData.temperature}°C`,
      icon: Thermometer,
      color: 'text-orange-400',
      status: sensorData.temperature >= 18 && sensorData.temperature <= 35 ? 'Normal' : 'Attention',
      change: `${average(historyData.temperature).toFixed(1)}°C avg`
    },
    {
      label: 'Humidity',
      value: `${sensorData.humidity}%`,
      icon: CloudRain,
      color: 'text-blue-400',
      status: sensorData.humidity >= 40 && sensorData.humidity <= 85 ? 'Good' : 'Attention',
      change: `${average(historyData.humidity).toFixed(1)}% avg`
    },
    {
      label: 'Air Quality',
      value: `${sensorData.airQuality} AQI`,
      icon: WindIcon,
      color: 'text-purple-400',
      status: sensorData.airQuality <= 100 ? 'Healthy' : 'Attention',
      change: `${average(historyData.airQuality).toFixed(1)} avg`
    },
    {
      label: 'Water Usage',
      value: `${sensorData.waterUsage} L`,
      icon: Gauge,
      color: 'text-cyan-400',
      status: 'Live',
      change: `${average(historyData.waterUsage).toFixed(1)} L avg`
    },
    {
      label: 'Crop Health',
      value: `${sensorData.cropHealth}%`,
      icon: Leaf,
      color: 'text-green-400',
      status: sensorData.cropHealth >= 80 ? 'Excellent' : sensorData.cropHealth >= 60 ? 'Good' : 'Attention',
      change: sensorData.aiStatus
    }
  ]

  const buildReport = (template = reportTemplates[3]) => {
    const generatedAt = new Date()
    const report = {
      id: `${template.id}-${generatedAt.getTime()}`,
      title: template.title,
      type: template.type,
      icon: template.icon,
      chart: template.chart,
      date: generatedAt.toISOString().slice(0, 10),
      generatedAt: generatedAt.toISOString(),
      size: 'Live',
      status: 'Generated',
      snapshot: {
        moisture: sensorData.moisture,
        temperature: sensorData.temperature,
        humidity: sensorData.humidity,
        airQuality: sensorData.airQuality,
        waterUsage: sensorData.waterUsage,
        cropHealth: sensorData.cropHealth
      }
    }

    return report
  }

  const saveReports = (reportsToSave) => {
    setStoredReports(reportsToSave)
    localStorage.setItem('agrisense_reports', JSON.stringify(reportsToSave))
  }

  const handleGenerateReport = () => {
    if (dataError || isLoading) return

    setIsGenerating(true)

    const report = buildReport()
    const updated = [report, ...storedReports].slice(0, 100)

    saveReports(updated)
    setSelectedReport(report)

    setTimeout(() => {
      setIsGenerating(false)
    }, 500)
  }

  const downloadPdfReport = (report = selectedReport || buildReport()) => {
    const doc = new jsPDF()
    const snapshot = report.snapshot || {
      moisture: sensorData.moisture,
      temperature: sensorData.temperature,
      humidity: sensorData.humidity,
      airQuality: sensorData.airQuality,
      waterUsage: sensorData.waterUsage,
      cropHealth: sensorData.cropHealth
    }

    doc.setFontSize(20)
    doc.text('AgriSense AI - Sensor Report', 20, 20)

    doc.setFontSize(11)
    doc.text(`Report: ${report.title}`, 20, 32)
    doc.text(`Type: ${report.type}`, 20, 40)
    doc.text(`Generated: ${new Date(report.generatedAt || Date.now()).toLocaleString()}`, 20, 48)
    doc.text(`ThingSpeak Channel: ${THINGSPEAK_API.CHANNEL_ID}`, 20, 56)

    doc.setFontSize(14)
    doc.text('Latest Live Sensor Values', 20, 72)

    doc.setFontSize(11)
    const rows = [
      ['Soil Moisture', `${snapshot.moisture}%`],
      ['Temperature', `${snapshot.temperature} °C`],
      ['Humidity', `${snapshot.humidity}%`],
      ['Air Quality', `${snapshot.airQuality} AQI`],
      ['Water Usage', `${snapshot.waterUsage} L`],
      ['Crop Health', `${snapshot.cropHealth}%`]
    ]

    rows.forEach(([label, value], index) => {
      doc.text(label, 25, 84 + index * 9)
      doc.text(value, 100, 84 + index * 9)
    })

    doc.setFontSize(14)
    doc.text('History Summary', 20, 146)
    doc.setFontSize(11)

    const summary = [
      ['Average Soil Moisture', `${average(historyData.moisture).toFixed(2)}%`],
      ['Average Temperature', `${average(historyData.temperature).toFixed(2)} °C`],
      ['Average Humidity', `${average(historyData.humidity).toFixed(2)}%`],
      ['Average Air Quality', `${average(historyData.airQuality).toFixed(2)} AQI`],
      ['Average Water Usage', `${average(historyData.waterUsage).toFixed(2)} L`],
      ['Data Points', String(historyData.labels.length)]
    ]

    summary.forEach(([label, value], index) => {
      doc.text(label, 25, 158 + index * 9)
      doc.text(value, 115, 158 + index * 9)
    })

    doc.setFontSize(9)
    doc.text(
      'Source: ThingSpeak live channel data. Values are fetched directly from the configured channel.',
      20,
      222
    )

    doc.save(`AgriSense-${report.title.replace(/[^a-z0-9]+/gi, '-')}.pdf`)
  }

  const downloadCsvReport = () => {
    const rows = [
      ['Timestamp', 'Soil Moisture %', 'Temperature °C', 'Humidity %', 'Air Quality AQI', 'Water Usage L'],
      ...historyData.labels.map((label, index) => [
        label,
        historyData.moisture[index] ?? '',
        historyData.temperature[index] ?? '',
        historyData.humidity[index] ?? '',
        historyData.airQuality[index] ?? '',
        historyData.waterUsage[index] ?? ''
      ])
    ]

    const csv = rows
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\n')

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')

    link.href = url
    link.download = `AgriSense-ThingSpeak-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()

    URL.revokeObjectURL(url)
  }

  const handleExport = (format, report = selectedReport) => {
    if (format === 'pdf') {
      downloadPdfReport(report || buildReport())
    } else if (format === 'csv') {
      downloadCsvReport()
    } else if (format === 'print') {
      window.print()
    } else if (format === 'share') {
      const shareText =
        `AgriSense AI Live Report: Soil ${sensorData.moisture}%, ` +
        `Temperature ${sensorData.temperature}°C, Humidity ${sensorData.humidity}%, ` +
        `Air Quality ${sensorData.airQuality} AQI, Water ${sensorData.waterUsage} L.`

      if (navigator.share) {
        navigator.share({
          title: 'AgriSense AI Live Report',
          text: shareText
        }).catch(() => {})
      } else if (navigator.clipboard) {
        navigator.clipboard.writeText(shareText)
      }
    }
  }



  const getStatusColor = (status) => {
    const colors = {
      'Generated': 'bg-emerald-500/20 text-emerald-400 border-emerald-500/20',
      'Processing': 'bg-yellow-500/20 text-yellow-400 border-yellow-500/20',
      'Pending': 'bg-blue-500/20 text-blue-400 border-blue-500/20',
      'Error': 'bg-red-500/20 text-red-400 border-red-500/20'
    }
    return colors[status] || colors['Generated']
  }

  return (
    <div className="container mx-auto px-4 py-8 relative">
      {/* Volumetric Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-green-500/10 rounded-full blur-3xl animate-pulse delay-1000" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-teal-500/5 rounded-full blur-3xl animate-pulse delay-2000" />
      </div>

      {/* Header */}
      <div className="relative flex flex-col md:flex-row items-start md:items-center justify-between mb-8 gap-4">
        <div className="fade-up">
          <h1 className="text-4xl font-bold gradient-text">Reports & Analytics</h1>
          <p className="text-gray-400 mt-1">Real-time ThingSpeak sensor data with AI-powered insights</p>
        </div>
        <div className="flex flex-wrap gap-3">
          <button 
            onClick={handleGenerateReport}
            disabled={isGenerating || isLoading || Boolean(dataError)}
            className="btn-primary flex items-center gap-2 px-6 py-3"
          >
            {isGenerating ? (
              <>
                <RefreshCw size={18} className="animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <FileText size={18} />
                Generate Report
              </>
            )}
          </button>
          <button className="glass px-4 py-3 rounded-xl hover:bg-white/10 transition-all duration-300">
            <Upload size={18} className="text-emerald-400" />
          </button>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="relative glass p-6 rounded-2xl mb-8 backdrop-blur-xl border border-emerald-500/10">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex-1 min-w-[200px] flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2 border border-white/5">
            <Search size={18} className="text-emerald-400" />
            <input
              type="text"
              placeholder="Search reports..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent text-white border-none focus:outline-none flex-1"
            />
          </div>
          <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2 border border-white/5">
            <Calendar size={18} className="text-emerald-400" />
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value)}
              className="bg-transparent text-white border-none focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg px-2 py-1"
            >
              <option value="today" className="bg-slate-900">Today</option>
              <option value="week" className="bg-slate-900">This Week</option>
              <option value="month" className="bg-slate-900">This Month</option>
              <option value="year" className="bg-slate-900">This Year</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-white/5 rounded-xl px-4 py-2 border border-white/5">
            <Filter size={18} className="text-emerald-400" />
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="bg-transparent text-white border-none focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-lg px-2 py-1"
            >
              <option value="all" className="bg-slate-900">All Reports</option>
              <option value="sensor" className="bg-slate-900">Sensor Data</option>
              <option value="weather" className="bg-slate-900">Weather</option>
              <option value="ai" className="bg-slate-900">AI Insights</option>
              <option value="comprehensive" className="bg-slate-900">Comprehensive</option>
            </select>
          </div>
        </div>
      </div>

      {/* Live Sensor Summary */}
      <div className="relative mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Activity size={20} className="text-emerald-400 animate-pulse" />
          <h2 className="text-xl font-semibold text-white">Live ThingSpeak Sensor Data</h2>
          <span className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Live
          </span>
          <span className="text-xs text-gray-400">
            ThingSpeak update: {lastThingSpeakUpdate}
          </span>
        </div>
        {dataError && (
          <div className="mb-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-300">
            Live data error: {dataError}. Check the ThingSpeak channel ID/API key and browser network access.
          </div>
        )}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {sensorCards.map((item, index) => (
            <div 
              key={index}
              className="glass p-4 rounded-xl text-center hover:scale-105 transition-all duration-300 cursor-pointer group border border-white/5 hover:border-emerald-500/20"
            >
              <item.icon className={`w-8 h-8 mx-auto mb-2 ${item.color} group-hover:scale-110 transition-transform`} />
              <div className="text-2xl font-bold text-white">{item.value}</div>
              <div className="text-xs text-gray-400 mt-1">{item.label}</div>
              <div className={`text-xs mt-1 px-2 py-0.5 rounded-full inline-block ${
                item.status === 'Optimal' || item.status === 'Excellent' || item.status === 'Healthy' 
                  ? 'bg-emerald-500/20 text-emerald-400'
                  : item.status === 'Good' || item.status === 'Efficient'
                  ? 'bg-blue-500/20 text-blue-400'
                  : 'bg-orange-500/20 text-orange-400'
              }`}>
                {item.status}
              </div>
              <div className="text-xs text-gray-500 mt-1">{item.change}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, index) => (
          <div 
            key={index}
            className={`bg-gradient-to-br ${stat.gradient} rounded-xl p-6 text-white hover:scale-105 transition-all duration-300 cursor-pointer shadow-lg shadow-emerald-500/10`}
          >
            <div className="flex items-center justify-between">
              <stat.icon size={28} className="opacity-80" />
              <span className="text-3xl font-bold">{stat.value}</span>
            </div>
            <p className="mt-2 text-white/80 text-sm">{stat.label}</p>
          </div>
        ))}
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        <div className="glass p-6 rounded-2xl h-80">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Droplets size={18} className="text-emerald-400" />
            Soil Moisture History
          </h3>
          {!isLoading && (
            <Line 
              data={createChartData(
                'Soil Moisture %', 
                historyData.moisture, 
                'rgba(16,185,129,0.2)',
                '#10b981'
              )}
              options={chartOptions}
            />
          )}
        </div>
        <div className="glass p-6 rounded-2xl h-80">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Thermometer size={18} className="text-orange-400" />
            Temperature History
          </h3>
          {!isLoading && (
            <Line 
              data={createChartData(
                'Temperature °C', 
                historyData.temperature, 
                'rgba(251,146,60,0.2)',
                '#fb923c'
              )}
              options={chartOptions}
            />
          )}
        </div>
        <div className="glass p-6 rounded-2xl h-80">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <CloudRain size={18} className="text-blue-400" />
            Humidity History
          </h3>
          {!isLoading && (
            <Line 
              data={createChartData(
                'Humidity %', 
                historyData.humidity, 
                'rgba(96,165,250,0.2)',
                '#60a5fa'
              )}
              options={chartOptions}
            />
          )}
        </div>
        <div className="glass p-6 rounded-2xl h-80">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <WindIcon size={18} className="text-purple-400" />
            Air Quality History
          </h3>
          {!isLoading && (
            <Line 
              data={createChartData(
                'Air Quality (AQI)', 
                historyData.airQuality, 
                'rgba(168,85,247,0.2)',
                '#a855f7'
              )}
              options={chartOptions}
            />
          )}
        </div>
      </div>

      {/* AI Recommendations */}
      <div className="glass-green-strong p-6 rounded-2xl mb-8 border border-emerald-500/20">
        <div className="flex items-center gap-3 mb-4">
          <Brain size={24} className="text-emerald-400 animate-pulse" />
          <h2 className="text-xl font-semibold text-white">AI Recommendations</h2>
          <span className="text-xs bg-emerald-500/20 text-emerald-400 px-3 py-1 rounded-full">Powered by AI</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {aiRecommendations.map((rec) => (
            <div 
              key={rec.id}
              className="glass p-4 rounded-xl hover:scale-105 transition-all duration-300 cursor-pointer border border-white/5 hover:border-emerald-500/20"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="text-white font-semibold text-sm">{rec.title}</h4>
                  <p className="text-gray-400 text-xs mt-1">{rec.description}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-full ${
                  rec.priority === 'High' ? 'bg-red-500/20 text-red-400' :
                  rec.priority === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                  'bg-emerald-500/20 text-emerald-400'
                }`}>
                  {rec.priority}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Crop Health Score */}
      <div className="glass p-6 rounded-2xl mb-8">
        <div className="flex items-center gap-3 mb-4">
          <Leaf size={20} className="text-emerald-400" />
          <h2 className="text-xl font-semibold text-white">Crop Health Score</h2>
        </div>
        <div className="flex items-center gap-8">
          <div className="relative w-32 h-32">
            <svg className="w-32 h-32 transform -rotate-90">
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="rgba(16,185,129,0.2)"
                strokeWidth="12"
                fill="none"
              />
              <circle
                cx="64"
                cy="64"
                r="56"
                stroke="#10b981"
                strokeWidth="12"
                fill="none"
                strokeDasharray={`${sensorData.cropHealth * 3.52} 352`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex items-center justify-center">
              <span className="text-3xl font-bold text-white">{sensorData.cropHealth}%</span>
            </div>
          </div>
          <div className="flex-1 grid grid-cols-2 gap-4">
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-gray-400">Status</div>
              <div className="text-white font-semibold">Excellent</div>
            </div>
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-gray-400">Trend</div>
              <div className="text-emerald-400 font-semibold">↑ +0.8%</div>
            </div>
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-gray-400">Prediction</div>
              <div className="text-white font-semibold">Stable</div>
            </div>
            <div className="glass p-3 rounded-xl">
              <div className="text-xs text-gray-400">Last Updated</div>
              <div className="text-white font-semibold text-sm">{new Date().toLocaleTimeString()}</div>
            </div>
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
          <AlertCircle size={20} className="text-emerald-400" />
          Alerts & Notifications
        </h2>
        <div className="space-y-3">
          {alerts.map((alert) => (
            <div 
              key={alert.id}
              className={`glass p-4 rounded-xl border-l-4 ${
                alert.type === 'warning' ? 'border-yellow-500' :
                alert.type === 'info' ? 'border-blue-500' :
                'border-emerald-500'
              } hover:scale-[1.01] transition-all duration-300`}
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  {alert.type === 'warning' && <AlertTriangle size={18} className="text-yellow-400 mt-0.5" />}
                  {alert.type === 'info' && <AlertCircle size={18} className="text-blue-400 mt-0.5" />}
                  {alert.type === 'success' && <CheckCircle size={18} className="text-emerald-400 mt-0.5" />}
                  <div>
                    <p className="text-white text-sm">{alert.message}</p>
                    <p className="text-gray-400 text-xs mt-1">{alert.time}</p>
                  </div>
                </div>
                <button className="text-gray-400 hover:text-white transition-colors">
                  <Eye size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Selected Report */}
      {selectedReport && (
        <div className="glass p-6 rounded-2xl mb-8 border border-emerald-500/20">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <p className="text-xs text-emerald-400 uppercase tracking-wider">Selected Report</p>
              <h3 className="text-xl font-semibold text-white mt-1">{selectedReport.title}</h3>
              <p className="text-sm text-gray-400 mt-1">
                Generated {new Date(selectedReport.generatedAt || Date.now()).toLocaleString()}
              </p>
            </div>
            <button
              onClick={() => downloadPdfReport(selectedReport)}
              className="btn-primary flex items-center gap-2 px-5 py-3"
            >
              <Download size={18} />
              Download This PDF
            </button>
          </div>
        </div>
      )}

      {/* Export Buttons */}
      <div className="flex flex-wrap gap-4 mb-8">
        <button onClick={() => handleExport('pdf')} className="btn-primary flex items-center gap-2 px-6 py-3">
          <Download size={18} />
          Export PDF
        </button>
        <button onClick={() => handleExport('csv')} className="btn-secondary flex items-center gap-2 px-6 py-3">
          <FileText size={18} />
          Export CSV
        </button>
        <button onClick={() => handleExport('print')} className="btn-secondary flex items-center gap-2 px-6 py-3">
          <Printer size={18} />
          Print Report
        </button>
        <button onClick={() => handleExport('share')} className="btn-secondary flex items-center gap-2 px-6 py-3">
          <Share2 size={18} />
          Share
        </button>
      </div>

      {/* Reports Table */}
      <div className="relative glass rounded-2xl overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-white/5">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Report</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Date</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Type</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Size</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {reports.filter(report => {
                const matchesSearch = report.title.toLowerCase().includes(searchQuery.toLowerCase())

                const reportDate = new Date(report.generatedAt || report.date)
                const now = new Date()
                const diffDays = Number.isNaN(reportDate.getTime())
                  ? Infinity
                  : Math.floor((now - reportDate) / (1000 * 60 * 60 * 24))

                const matchesDate =
                  dateRange === 'today' ? diffDays === 0 :
                  dateRange === 'week' ? diffDays <= 7 :
                  dateRange === 'month' ? diffDays <= 31 :
                  dateRange === 'year' ? diffDays <= 365 :
                  true

                const matchesType =
                  reportType === 'all' ||
                  (reportType === 'sensor' && report.type === 'Sensor Data') ||
                  (reportType === 'weather' && report.type === 'Weather') ||
                  (reportType === 'ai' && report.type === 'AI Insights') ||
                  (reportType === 'comprehensive' && report.type === 'Comprehensive')

                return matchesSearch && matchesDate && matchesType
              }).map((report) => (
                <tr key={report.id} className="hover:bg-white/5 transition-all duration-300 group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <FileText size={18} className="text-emerald-400" />
                      <span className="text-white font-medium">{report.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-400">{new Date(report.generatedAt || report.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-gray-400">{report.type}</td>
                  <td className="px-6 py-4 text-gray-400">{report.size}</td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(report.status)}`}>
                      <span className={`inline-block w-1.5 h-1.5 rounded-full mr-1.5 ${
                        report.status === 'Generated' ? 'bg-emerald-400' : 
                        report.status === 'Processing' ? 'bg-yellow-400 animate-pulse' :
                        'bg-blue-400'
                      }`} />
                      {report.status}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() => downloadPdfReport(report)}
                        className="text-emerald-400 hover:text-emerald-300 transition-colors group-hover:gap-2 transition-all"
                        title="Download PDF"
                      >
                        <Download size={16} />
                      </button>
                      <button
                        onClick={() => setSelectedReport(report)}
                        className="text-gray-400 hover:text-white transition-colors"
                        title="View report"
                      >
                        <Eye size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Reports