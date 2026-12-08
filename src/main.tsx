import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { MotionProvider } from "./lib/motion";
import App from "./App";
import "./styles/tokens.css";
import "./styles/base.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <MotionProvider>
      <App />
    </MotionProvider>
  </StrictMode>,
);
