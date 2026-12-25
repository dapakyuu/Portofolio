import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import ContentProvider from "./content/ContentProvider";
import "./base.css";

window.splash?.to(16, 30, "Memuat isi");
createRoot(document.getElementById("root")).render(
  <StrictMode>
    <ContentProvider>
      <App />
    </ContentProvider>
  </StrictMode>,
);
