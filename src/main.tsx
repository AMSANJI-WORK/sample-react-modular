import { StrictMode, useState, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { Sun, Moon, Languages } from "lucide-react";
import "@fontsource-variable/inter/index.css";
import "@fontsource-variable/vazirmatn/index.css";
import "./app/style.css";
import { Providers } from "./app/Providers";
import { Market } from "./features/market";
function App() {
  const [light, theme] = useState(false);
  const [fa, language] = useState(false);
  useEffect(() => {
    document.documentElement.dir = fa ? "rtl" : "ltr";
    document.documentElement.lang = fa ? "fa" : "en";
    document.documentElement.dataset.theme = light ? "light" : "dark";
  }, [light, fa]);
  return (
    <Providers fa={fa}>
      <header>
        <nav>
          <strong className="brand" dir="ltr">
            <svg viewBox="0 0 40 34" width="38" aria-hidden="true">
              <path
                d="M1 19h8L15 5l8 24 6-16 4 6h6"
                fill="none"
                stroke="var(--accent)"
                strokeLinejoin="round"
                strokeWidth="4"
              />
            </svg>
            Pulse
          </strong>
          <div className="tools">
            <button onClick={() => language((v) => !v)}>
              <Languages />
              {fa ? "EN" : "فارسی"}
            </button>
            <button
              aria-label={fa ? "تغییر پوسته" : "Toggle theme"}
              onClick={() => theme((l) => !l)}
            >
              {light ? <Moon /> : <Sun />}
            </button>
          </div>
        </nav>
      </header>
      <Market fa={fa} />
      <footer>
        {fa
          ? "شبیه‌ساز آموزشی با داده‌های مصنوعی"
          : "Synthetic market data · For demonstration only"}
        <span dir="ltr">PULSE / 01</span>
      </footer>
    </Providers>
  );
}
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
