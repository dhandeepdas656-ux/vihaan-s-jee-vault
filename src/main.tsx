import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./style.css";

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    // Resolve from the deployed app path so GitHub Pages project sites work.
    const serviceWorkerUrl = new URL("./sw.js", document.baseURI);
    navigator.serviceWorker.register(serviceWorkerUrl).catch(error =>
      console.warn("Offline setup:", error)
    );
  });
}
ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode><App /></React.StrictMode>
);
