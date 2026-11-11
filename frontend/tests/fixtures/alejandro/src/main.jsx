import React from "react";
import { createRoot } from "react-dom/client";
import "bootstrap/dist/css/bootstrap.min.css";
import "./styles/theme.css";
import App from "./App";
import { initializeData } from "./services/initialize";
import ErrorBoundary from "./components/ErrorBoundary";
let startupError;
try {
  initializeData();
} catch (error) {
  startupError = error;
}
function Startup() {
  if (startupError) throw startupError;
  return <App />;
}
createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ErrorBoundary>
      <Startup />
    </ErrorBoundary>
  </React.StrictMode>,
);
