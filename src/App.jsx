import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useState, useEffect } from "react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import SensorCard from "./components/SensorCard";
import WeatherCard from "./components/WeatherCard";
import Charts from "./components/Charts";
import Alerts from "./components/Alerts";
import Recommendation from "./components/Recommendation";
import FarmerVoice from "./components/FarmerVoice";
import Contact from "./components/Contact";

import Reports from "./pages/Reports";

import { fetchSensorData } from "./api/thingspeak";

function Home({ sensorData }) {
  return (
    <>
      <Hero />
      <SensorCard sensorData={sensorData} />
      <WeatherCard />
      <Charts sensorData={sensorData} />
      <Alerts sensorData={sensorData} />
      <Recommendation sensorData={sensorData} />
      <FarmerVoice
        sensorData={sensorData}
        weatherData={null}
        marketData={null}
        newsData={null}
      />
      <Contact />
    </>
  );
}

function App() {
  const [sensorData, setSensorData] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      const data = await fetchSensorData();

      if (data) {
        setSensorData({
          soilMoisture: Number(data.field1),
          airQuality: Number(data.field2),
          temperature: Number(data.field3),
          humidity: Number(data.field4),
        });
      }
    };

    loadData();

    const timer = setInterval(loadData, 15000);

    return () => clearInterval(timer);
  }, []);

  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route
          path="/"
          element={<Home sensorData={sensorData} />}
        />

        <Route
          path="/reports"
          element={<Reports />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;