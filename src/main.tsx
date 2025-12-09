import React from "react";
import ReactDOM from "react-dom/client";
import TourWidget from "./TourWidget";
import "./index.css"; // Make sure to keep your CSS here

// 1. Find the script tag that loaded this code
// We look for the script that has the 'data-tour-id' attribute
const scriptTag = document.querySelector("script[data-tour-id]");
const tourId = scriptTag?.getAttribute("data-tour-id");

if (tourId) {
  // 2. Create a container for our widget
  // We use a unique ID to avoid conflicts with the host site
  const widgetRoot = document.createElement("div");
  widgetRoot.id = "tour-widget-root";
  widgetRoot.style =
    "position: absolute;  top: 0;  left: 0;  z-index: 99999; pointer-events: none;";
  document.body.appendChild(widgetRoot);

  // 3. Mount the App
  ReactDOM.createRoot(widgetRoot).render(
    <React.StrictMode>
      <TourWidget tourId={tourId} />
    </React.StrictMode>
  );
} else {
  console.warn("Tour Widget: No 'data-tour-id' found on script tag.");
}
