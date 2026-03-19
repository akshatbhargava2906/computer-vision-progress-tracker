import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import CVChecklist from "./App.jsx";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <CVChecklist />
  </StrictMode>
);
