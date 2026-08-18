import React, { useEffect, useMemo, useState } from "react";
import { fetchSensorHistory } from "../api/thingspeak";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
} from 'chart.js'
import { Line } from 'react-chartjs-2'
import { Activity, Wifi, WifiOff } from 'lucide-react'

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
  Filler
)

const THINGSPEAK_CHANNEL_ID = 2888465;
const THINGSPEAK_READ_API_KEY = "5VFH0F5WIYLIN4ES";
const REFRESH_MS = 15000
const LIMIT = 100

const chartMeta = [
  {
    key: "field1",
    label: "Soil Moisture",
    unit: "",
    border: "#3B82F6",
    gradient: ["rgba(59,130,246,.35)", "rgba(59,130,246,.02)"],
  },
  {
    key: "field3",
    label: "Temperature",
    unit: "°C",
    border: "#EF4444",
    gradient: ["rgba(239,68,68,.35)", "rgba(239,68,68,.02)"],
  },
  {
    key: "field4",
    label: "Humidity",
    unit: "%",
    border: "#06B6D4",
    gradient: ["rgba(6,182,212,.35)", "rgba(6,182,212,.02)"],
  },
  {
    key: "field2",
    label: "Air Quality",
    unit: "",
    border: "#8B5CF6",
    gradient: ["rgba(139,92,246,.35)", "rgba(139,92,246,.02)"],
  },
];

const Charts = () => {
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)
  const [isLive, setIsLive] = useState(false)
  const [error, setError] = useState('')

 const fetchThingSpeakHistory = async () => {
  try {
    setError("");

    const json = await fetchSensorHistory();

    setHistory(json.feeds || []);

    setIsLive(true);
  } catch (err) {
    setError("Failed to fetch ThingSpeak data");
    setIsLive(false);
  } finally {
    setLoading(false);
  }
};
  useEffect(() => {
    fetchThingSpeakHistory()
    const interval = setInterval(fetchThingSpeakHistory, REFRESH_MS)
    return () => clearInterval(interval)
  }, [])

  const processed = useMemo(() => {
    return chartMeta.map((item) => {
      const labels = history.map((row) =>
        row.created_at
          ? new Date(row.created_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            })
          : ''
      )

      const values = history.map((row) => {
        const raw = row[item.key]
        return raw === null || raw === undefined || raw === '' ? null : Number(raw)
      })

      const latestIndex = [...values].reverse().findIndex((v) => v !== null)
      const latestValue =
        latestIndex === -1 ? '—' : values[values.length - 1 - latestIndex]

      return { ...item, labels, values, latestValue }
    })
  }, [history])

  const makeOptions = (title) => ({
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      title: { display: false },
      tooltip: {
        backgroundColor: 'rgba(15, 23, 42, 0.95)',
        titleColor: '#fff',
        bodyColor: '#fff',
        borderColor: 'rgba(255,255,255,0.1)',
        borderWidth: 1
      }
    },
    scales: {
      y: {
        beginAtZero: false,
        grid: { color: 'rgba(255,255,255,0.08)' },
        ticks: { color: 'rgba(255,255,255,0.7)' }
      },
      x: {
        grid: { display: false },
        ticks: { color: 'rgba(255,255,255,0.7)', maxTicksLimit: 8 }
      }
    }
  })

  return (
    <div className="p-4 md:p-6">
      <div className="mb-6 flex items-center justify-between rounded-2xl bg-slate-900/90 px-5 py-4 text-white shadow-xl">
        <div>
          <h3 className="text-xl font-bold">Live ThingSpeak Charts</h3>
          <p className="text-sm text-slate-300">Last {LIMIT} sensor readings • Auto refresh every 15 seconds</p>
        </div>
        <div className={`flex items-center gap-2 rounded-full px-3 py-2 text-sm ${isLive ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'}`}>
          {isLive ? <Wifi size={16} /> : <WifiOff size={16} />}
          {isLive ? 'Live' : 'Offline'}
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      <div className="grid gap-5 md:grid-cols-2">
        {loading ? (
          <div className="col-span-2 rounded-2xl bg-white p-10 text-center shadow-lg">
            Loading charts...
          </div>
        ) : (
          processed.map((chart, index) => {
            const data = {
              labels: chart.labels,
              datasets: [
                {
                  data: chart.values,
                  borderColor: chart.border,
                  backgroundColor: (context) => {
                    const chartArea = context.chart.chartArea
                    if (!chartArea) return chart.gradient[1]
                    const chartJs = context.chart.ctx.createLinearGradient(0, chartArea.top, 0, chartArea.bottom)
                    chartJs.addColorStop(0, chart.gradient[0])
                    chartJs.addColorStop(1, chart.gradient[1])
                    return chartJs
                  },
                  fill: true,
                  tension: 0.45,
                  borderWidth: 3,
                  pointRadius: 2,
                  pointHoverRadius: 6,
                  pointBackgroundColor: chart.border,
                  pointBorderColor: '#fff',
                  pointBorderWidth: 2,
                  spanGaps: true
                }
              ]
            }

            return (
              <div
                key={chart.key}
                className="group rounded-3xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 p-5 text-white shadow-2xl transition-transform duration-300 hover:-translate-y-1 hover:shadow-cyan-500/20"
              >
                <div className="mb-4 flex items-start justify-between">
                  <div>
                    <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs text-emerald-300">
                      <Activity size={14} />
                      Live
                    </div>
                    <h4 className="text-lg font-semibold">{chart.label}</h4>
                    <p className="mt-1 text-3xl font-bold">
                      {chart.latestValue} <span className="text-base font-medium text-slate-300">{chart.unit}</span>
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 px-3 py-2 text-xs text-slate-300">
                    Chart {index + 1}
                  </div>
                </div>

                <div className="h-72">
                  <Line data={data} options={makeOptions(chart.label)} />
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default Charts