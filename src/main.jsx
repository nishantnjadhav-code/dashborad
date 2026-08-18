import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./index.css";

const rootElement = document.getElementById("root");

if (!rootElement) {
  throw new Error("Root element not found");
}

document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("bg-move");
});

const fogLayer = document.createElement("div");
fogLayer.className = "volumetric-fog-layer";
document.body.prepend(fogLayer);

const particles = document.createElement("div");
particles.className = "floating-particles";
document.body.appendChild(particles);

const root = ReactDOM.createRoot(rootElement);

root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);