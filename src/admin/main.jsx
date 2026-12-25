import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import Admin from "./Admin";
import "../base.css";
import "./admin.css";

window.splash?.to(30, 45, "Memeriksa sesi");
createRoot(document.getElementById("root")).render(<StrictMode><Admin /></StrictMode>);
