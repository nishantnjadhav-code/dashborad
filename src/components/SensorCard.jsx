import React from "react";

const SensorCards = ({ sensorData }) => {
  const soil = Number(sensorData?.soilMoisture ?? 0);
  const temp = Number(sensorData?.temperature ?? 0);
  const humidity = Number(sensorData?.humidity ?? 0);
  const air = Number(sensorData?.airQuality ?? 0);

  const sensors = [
    {
      id: "soil",
      title: "Soil Moisture",
      value: sensorData ? soil : "Loading...",
      unit: "",
      icon: "💧",
      color: "from-blue-500 to-blue-600",
      status:
        soil < 1500
          ? "Wet"
          : soil < 3000
          ? "Moderate"
          : "Dry",
      statusColor:
        soil < 1500
          ? "text-green-500"
          : soil < 3000
          ? "text-yellow-500"
          : "text-red-500",
    },
    {
      id: "temp",
      title: "Temperature",
      value: sensorData ? temp.toFixed(1) : "Loading...",
      unit: "°C",
      icon: "🌡️",
      color: "from-red-500 to-red-600",
      status:
        temp > 35
          ? "High"
          : temp > 25
          ? "Normal"
          : "Low",
      statusColor:
        temp > 35
          ? "text-red-500"
          : temp > 25
          ? "text-green-500"
          : "text-blue-500",
    },
    {
      id: "humidity",
      title: "Humidity",
      value: sensorData ? humidity.toFixed(1) : "Loading...",
      unit: "%",
      icon: "💦",
      color: "from-cyan-500 to-cyan-600",
      status:
        humidity > 70
          ? "High"
          : humidity > 40
          ? "Good"
          : "Low",
      statusColor:
        humidity > 70
          ? "text-yellow-500"
          : humidity > 40
          ? "text-green-500"
          : "text-red-500",
    },
    {
      id: "air",
      title: "Air Quality",
      value: sensorData ? air : "Loading...",
      unit: "",
      icon: "🌬️",
      color: "from-purple-500 to-purple-600",
      status:
        air < 1000
          ? "Good"
          : air < 2500
          ? "Moderate"
          : "Poor",
      statusColor:
        air < 1000
          ? "text-green-500"
          : air < 2500
          ? "text-yellow-500"
          : "text-red-500",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 my-8">
      {sensors.map((sensor) => (
        <div
          key={sensor.id}
          className="bg-white rounded-2xl shadow-lg hover:shadow-xl transition duration-300 overflow-hidden"
        >
          <div className={`bg-gradient-to-r ${sensor.color} p-5 text-white`}>
            <div className="flex justify-between items-center">
              <span className="text-4xl">{sensor.icon}</span>
              <span className="bg-white/20 px-3 py-1 rounded-full text-xs">
                LIVE
              </span>
            </div>

            <h3 className="mt-4 text-lg font-semibold">{sensor.title}</h3>

            <p className="text-3xl font-bold mt-2">
              {sensor.value}
              {sensor.unit}
            </p>
          </div>

          <div className="p-4 flex justify-between items-center">
            <span className="text-gray-500 text-sm">Status</span>

            <span className={`font-semibold ${sensor.statusColor}`}>
              {sensor.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};

export default SensorCards;