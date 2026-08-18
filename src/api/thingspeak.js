import axios from "axios";

const THINGSPEAK_CHANNEL_ID = 2888465;
const THINGSPEAK_READ_API_KEY = "5VFH0F5WIYLIN4ES";

// Latest Sensor Data
export const fetchSensorData = async () => {
  try {
    const response = await axios.get(
      `https://api.thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}/feeds/last.json`,
      {
        params: {
          api_key: THINGSPEAK_READ_API_KEY,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching sensor data:", error);
    return null;
  }
};

// Sensor History
export const fetchSensorHistory = async () => {
  try {
    const response = await axios.get(
      `https://api.thingspeak.com/channels/${THINGSPEAK_CHANNEL_ID}/feeds.json`,
      {
        params: {
          api_key: THINGSPEAK_READ_API_KEY,
          results: 100,
        },
      }
    );

    return response.data;
  } catch (error) {
    console.error("Error fetching sensor history:", error);
    return null;
  }
};