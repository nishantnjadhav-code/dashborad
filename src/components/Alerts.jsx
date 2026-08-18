import React, { useState, useEffect } from "react";
import {
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  Bell,
  X,
} from "lucide-react";

const Alerts = ({ sensorData }) => {
  const [alerts, setAlerts] = useState([]);
  const [showAlert, setShowAlert] = useState(true);

  useEffect(() => {
    // Prevent crash while loading
    if (!sensorData) {
      setAlerts([]);
      return;
    }

    const newAlerts = [];

    // ===========================
    // Soil Moisture Alert
    // ===========================
    if (sensorData.soilMoisture > 3500) {
      newAlerts.push({
        id: "soil-dry",
        type: "danger",
        message: "🚨 Soil is DRY. Irrigation should start immediately.",
        icon: AlertTriangle,
      });
    } else if (sensorData.soilMoisture > 2000) {
      newAlerts.push({
        id: "soil-medium",
        type: "warning",
        message: "⚠️ Soil moisture is moderate. Irrigation recommended soon.",
        icon: AlertCircle,
      });
    } else {
      newAlerts.push({
        id: "soil-good",
        type: "success",
        message: "✅ Soil moisture is at a healthy level.",
        icon: CheckCircle,
      });
    }

    // ===========================
    // Temperature Alert
    // ===========================
    if (sensorData.temperature >= 35) {
      newAlerts.push({
        id: "temp-high",
        type: "danger",
        message: "🔥 Temperature is too high. Crops may suffer heat stress.",
        icon: AlertTriangle,
      });
    } else if (sensorData.temperature >= 30) {
      newAlerts.push({
        id: "temp-medium",
        type: "warning",
        message: "🌡️ Temperature is slightly high.",
        icon: AlertCircle,
      });
    } else {
      newAlerts.push({
        id: "temp-normal",
        type: "success",
        message: "✅ Temperature is normal.",
        icon: CheckCircle,
      });
    }

    // ===========================
    // Humidity Alert
    // ===========================
    if (sensorData.humidity >= 80) {
      newAlerts.push({
        id: "humidity-high",
        type: "warning",
        message: "💦 Humidity is very high. Fungal diseases may develop.",
        icon: AlertCircle,
      });
    } else if (sensorData.humidity >= 40) {
      newAlerts.push({
        id: "humidity-good",
        type: "success",
        message: "✅ Humidity is within the ideal range.",
        icon: CheckCircle,
      });
    } else {
      newAlerts.push({
        id: "humidity-low",
        type: "danger",
        message: "⚠️ Humidity is very low.",
        icon: AlertTriangle,
      });
    }

    // ===========================
    // Air Quality Alert
    // ===========================
    if (sensorData.airQuality > 3000) {
      newAlerts.push({
        id: "air-poor",
        type: "danger",
        message: "🚨 Poor Air Quality detected.",
        icon: AlertTriangle,
      });
    } else if (sensorData.airQuality > 1500) {
      newAlerts.push({
        id: "air-medium",
        type: "warning",
        message: "⚠️ Air Quality is moderate.",
        icon: AlertCircle,
      });
    } else {
      newAlerts.push({
        id: "air-good",
        type: "success",
        message: "✅ Air Quality is good.",
        icon: CheckCircle,
      });
    }

    setAlerts(newAlerts);
  }, [sensorData]);

  const getAlertColor = (type) => {
    switch (type) {
      case "danger":
        return "bg-red-100 border-red-500 text-red-700";

      case "warning":
        return "bg-yellow-100 border-yellow-500 text-yellow-700";

      default:
        return "bg-green-100 border-green-500 text-green-700";
    }
  };

  if (!showAlert) return null;

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 mt-8">
      {/* Header */}

      <div className="flex justify-between items-center mb-6">
        <div className="flex items-center gap-3">
          <Bell className="text-yellow-500" size={26} />

          <h2 className="text-2xl font-bold text-gray-800">
            Smart AI Alerts
          </h2>
        </div>

        <button
          onClick={() => setShowAlert(false)}
          className="text-gray-500 hover:text-red-500 transition"
        >
          <X size={22} />
        </button>
      </div>

      {/* Loading */}

      {!sensorData && (
        <div className="text-center text-gray-500 py-10">
          Loading sensor alerts...
        </div>
      )}

      {/* Alerts */}

      {sensorData && (
        <div className="space-y-4">
          {alerts.map((alert) => {
            const Icon = alert.icon;

            return (
              <div
                key={alert.id}
                className={`border-l-4 rounded-lg p-4 shadow-sm ${getAlertColor(
                  alert.type
                )}`}
              >
                <div className="flex gap-3">
                  <Icon size={24} className="mt-1 flex-shrink-0" />

                  <div>
                    <p className="font-semibold">{alert.message}</p>

                    <span className="text-xs opacity-80">
                      {new Date().toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Footer */}

      <div className="border-t mt-6 pt-4 flex justify-between items-center text-gray-500 text-sm">
        <span>
          Last Updated : {new Date().toLocaleTimeString()}
        </span>

        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>

          Live Monitoring
        </div>
      </div>
    </div>
  );
};

export default Alerts;