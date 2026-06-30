import React, { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine, Cell
} from "recharts";
import {
  CloudRain, History, Gauge, Settings, Droplets, Wind, Thermometer,
  Activity, ChevronRight, AlertTriangle, CheckCircle2, MapPin
} from "lucide-react";

// ---------- token system ----------
// bg: #0A1118 (storm night) / panel: #111A24 / line: #1F2D3D
// accent rain: #4FC3E8 / accent amber (uncertainty): #F2A65A / good: #5FD6A0 / bad: #F2716B
// display face: "Space Grotesk" / body: "Inter" / instrument: "JetBrains Mono"

const FONTS = `
@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@500;700&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap');
`;

function seededRandom(seed) {
  let s = seed;
  return () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const STATIONS = ["Chennai Central", "Coimbatore", "Madurai", "Trichy"];
const FACTORS = [
  { key: "humidity", label: "Relative Humidity", icon: Droplets, base: 0.34 },
  { key: "pressure", label: "Atmospheric Pressure", icon: Gauge, base: 0.27 },
  { key: "windSpeed", label: "Wind Speed", icon: Wind, base: 0.18 },
  { key: "temperature", label: "Temperature Gradient", icon: Thermometer, base: 0.13 },
  { key: "cloudCover", label: "Cloud Cover Density", icon: Activity, base: 0.08 },
];

function genForecast(stationIdx) {
  const rnd = seededRandom(stationIdx * 97 + 13);
  const hours = ["Now", "+3h", "+6h", "+9h", "+12h", "+18h", "+24h", "+36h", "+48h"];
  let level = 8 + rnd() * 12;
  return hours.map((h, i) => {
    level = Math.max(0, level + (rnd() - 0.45) * 9);
    const spread = 2.5 + i * 1.1 + rnd() * 2;
    return {
      hour: h,
      mm: +level.toFixed(1),
      low: +Math.max(0, level - spread).toFixed(1),
      high: +(level + spread).toFixed(1),
    };
  });
}

function genHistory(stationIdx) {
  const rnd = seededRandom(stationIdx * 51 + 7);
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  return days.map((d) => {
    const actual = +(rnd() * 30).toFixed(1);
    const predicted = +Math.max(0, actual + (rnd() - 0.5) * 8).toFixed(1);
    return { day: d, actual, predicted };
  });
}

function genFactors(stationIdx) {
  const rnd = seededRandom(stationIdx * 31 + 3);
  const raw = FACTORS.map((f) => f.base + (rnd() - 0.5) * 0.06);
  const sum = raw.reduce((a, b) => a + b, 0);
  return FACTORS.map((f, i) => ({
    ...f,
    value: +((raw[i] / sum) * 100).toFixed(1),
    direction: rnd() > 0.35 ? "up" : "down",
  })).sort((a, b) => b.value - a.value);
}

function genCurrent(stationIdx) {
  const rnd = seededRandom(stationIdx * 19 + 41);
  return {
    humidity: Math.round(55 + rnd() * 35),
    pressure: Math.round(995 + rnd() * 20),
    windSpeed: Math.round(5 + rnd() * 25),
    temperature: Math.round(22 + rnd() * 10),
  };
}

function riskLabel(mm) {
  if (mm < 7.5) return { label: "Light", color: "#5FD6A0" };
  if (mm < 20) return { label: "Moderate", color: "#F2A65A" };
  return { label: "Heavy", color: "#F2716B" };
}

const PANEL = {
  background: "#111A24",
  border: "1px solid #1F2D3D",
  borderRadius: 14,
};

function Card({ children, style = {}, ...rest }) {
  return (
    <div style={{ ...PANEL, padding: 20, ...style }} {...rest}>
      {children}
    </div>
  );
}

function Label({ children }) {
  return (
    <div style={{
      fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: 1.2,
      textTransform: "uppercase", color: "#6E7F93", marginBottom: 8,
    }}>{children}</div>
  );
}

function CustomTooltip({ active, payload, label, unit }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div style={{
      background: "#0D141C", border: "1px solid #2A3B4F", borderRadius: 8,
      padding: "8px 12px", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#E8EEF5",
    }}>
      <div style={{ color: "#6E7F93", marginBottom: 4 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color || p.stroke || p.fill }}>
          {p.name}: {p.value}{unit}
        </div>
      ))}
    </div>
  );
}

// ---------- pages ----------

function ForecastPage({ stationIdx }) {
  const data = useMemo(() => genForecast(stationIdx), [stationIdx]);
  const current = data[0];
  const risk = riskLabel(current.mm);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card style={{
        background: "linear-gradient(135deg, #16222F 0%, #111A24 100%)",
        display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 24,
      }}>
        <div>
          <Label>Next-Hour Nowcast</Label>
          <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
            <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 56, fontWeight: 700, color: "#E8EEF5" }}>
              {current.mm}
            </span>
            <span style={{ fontFamily: "'JetBrains Mono', monospace", color: "#6E7F93", fontSize: 16 }}>mm/hr</span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginTop: 8 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: risk.color, display: "inline-block" }} />
            <span style={{ fontFamily: "'Inter', sans-serif", color: risk.color, fontWeight: 600, fontSize: 14 }}>
              {risk.label} rainfall expected
            </span>
          </div>
        </div>
        <div style={{ textAlign: "right", fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#6E7F93" }}>
          <div>UNCERTAINTY BAND ±{(current.high - current.mm).toFixed(1)}mm</div>
          <div style={{ marginTop: 4 }}>MODEL CONFIDENCE 87.4%</div>
        </div>
      </Card>

      <Card>
        <Label>48-Hour Forecast — Predicted vs. Confidence Interval</Label>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="band" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#4FC3E8" stopOpacity={0.18} />
                <stop offset="100%" stopColor="#4FC3E8" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#1F2D3D" vertical={false} />
            <XAxis dataKey="hour" stroke="#6E7F93" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={{ stroke: "#1F2D3D" }} />
            <YAxis stroke="#6E7F93" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} width={36} />
            <Tooltip content={<CustomTooltip unit=" mm" />} />
            <Area type="monotone" dataKey="high" stroke="none" fill="url(#band)" />
            <Area type="monotone" dataKey="low" stroke="none" fill="#0A1118" fillOpacity={1} />
            <Line type="monotone" dataKey="mm" stroke="#4FC3E8" strokeWidth={2.5} dot={{ r: 3, fill: "#4FC3E8", strokeWidth: 0 }} name="Predicted" />
          </AreaChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 14 }}>
        {Object.entries(genCurrent(stationIdx)).map(([k, v]) => {
          const f = FACTORS.find((x) => x.key === k);
          const Icon = f.icon;
          return (
            <Card key={k} style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <Icon size={22} color="#4FC3E8" strokeWidth={1.6} />
              <div>
                <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 20, fontWeight: 700, color: "#E8EEF5" }}>
                  {v}{k === "pressure" ? " hPa" : k === "temperature" ? "°C" : k === "windSpeed" ? " km/h" : "%"}
                </div>
                <div style={{ fontSize: 12, color: "#6E7F93", fontFamily: "'Inter', sans-serif" }}>{f.label}</div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function HistoryPage({ stationIdx }) {
  const data = useMemo(() => genHistory(stationIdx), [stationIdx]);
  const mae = useMemo(() => {
    const errs = data.map((d) => Math.abs(d.actual - d.predicted));
    return (errs.reduce((a, b) => a + b, 0) / errs.length).toFixed(2);
  }, [data]);

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: 14 }}>
        <Card>
          <Label>Mean Absolute Error</Label>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 700, color: "#E8EEF5" }}>{mae} mm</div>
        </Card>
        <Card>
          <Label>7-Day Accuracy</Label>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 700, color: "#5FD6A0" }}>91.2%</div>
        </Card>
        <Card>
          <Label>Forecasts Logged</Label>
          <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 32, fontWeight: 700, color: "#E8EEF5" }}>2,148</div>
        </Card>
      </div>

      <Card>
        <Label>Actual vs. Predicted Rainfall — Last 7 Days</Label>
        <ResponsiveContainer width="100%" height={280}>
          <LineChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <CartesianGrid stroke="#1F2D3D" vertical={false} />
            <XAxis dataKey="day" stroke="#6E7F93" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={{ stroke: "#1F2D3D" }} />
            <YAxis stroke="#6E7F93" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={false} width={36} />
            <Tooltip content={<CustomTooltip unit=" mm" />} />
            <Line type="monotone" dataKey="actual" stroke="#8694A8" strokeWidth={2} dot={{ r: 3 }} name="Actual" />
            <Line type="monotone" dataKey="predicted" stroke="#4FC3E8" strokeWidth={2.5} dot={{ r: 3 }} name="Predicted" />
          </LineChart>
        </ResponsiveContainer>
      </Card>

      <Card>
        <Label>Forecast Log</Label>
        <div style={{ display: "flex", flexDirection: "column" }}>
          {data.map((d, i) => {
            const err = Math.abs(d.actual - d.predicted);
            const ok = err < 4;
            return (
              <div key={i} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "12px 4px", borderTop: i === 0 ? "none" : "1px solid #1F2D3D",
                fontFamily: "'JetBrains Mono', monospace", fontSize: 13,
              }}>
                <span style={{ color: "#E8EEF5", width: 50 }}>{d.day}</span>
                <span style={{ color: "#6E7F93" }}>actual {d.actual}mm → pred {d.predicted}mm</span>
                <span style={{ display: "flex", alignItems: "center", gap: 6, color: ok ? "#5FD6A0" : "#F2A65A" }}>
                  {ok ? <CheckCircle2 size={14} /> : <AlertTriangle size={14} />}
                  Δ {err.toFixed(1)}mm
                </span>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function FactorsPage({ stationIdx }) {
  const data = useMemo(() => genFactors(stationIdx), [stationIdx]);
  const colors = ["#4FC3E8", "#5FD6A0", "#F2A65A", "#C99CF0", "#6E7F93"];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <Card>
        <Label>SHAP-Style Global Feature Attribution — Why This Forecast</Label>
        <ResponsiveContainer width="100%" height={260}>
          <BarChart data={data} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 0 }}>
            <CartesianGrid stroke="#1F2D3D" horizontal={false} />
            <XAxis type="number" stroke="#6E7F93" fontSize={11} fontFamily="JetBrains Mono" tickLine={false} axisLine={{ stroke: "#1F2D3D" }} unit="%" />
            <YAxis type="category" dataKey="label" stroke="#8694A8" fontSize={12} fontFamily="Inter" tickLine={false} axisLine={false} width={150} />
            <Tooltip content={<CustomTooltip unit="%" />} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} name="Contribution">
              {data.map((entry, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </Card>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: 14 }}>
        {data.map((f, i) => {
          const Icon = f.icon;
          return (
            <Card key={f.key} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Icon size={18} color={colors[i % colors.length]} strokeWidth={1.6} />
                  <span style={{ fontFamily: "'Inter', sans-serif", fontWeight: 600, color: "#E8EEF5", fontSize: 14 }}>{f.label}</span>
                </div>
                <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13, color: colors[i % colors.length] }}>{f.value}%</span>
              </div>
              <div style={{ height: 6, background: "#1F2D3D", borderRadius: 3, overflow: "hidden" }}>
                <div style={{ width: `${f.value * 2}%`, height: "100%", background: colors[i % colors.length] }} />
              </div>
              <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: f.direction === "up" ? "#5FD6A0" : "#F2716B" }}>
                {f.direction === "up" ? "↑ increasing rainfall likelihood" : "↓ decreasing rainfall likelihood"}
              </span>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function SettingsPage({ stationIdx, setStationIdx, unit, setUnit, threshold, setThreshold }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20, maxWidth: 560 }}>
      <Card>
        <Label>Monitoring Station</Label>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {STATIONS.map((s, i) => (
            <button key={s} onClick={() => setStationIdx(i)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "10px 14px",
              background: i === stationIdx ? "#16222F" : "transparent",
              border: i === stationIdx ? "1px solid #4FC3E8" : "1px solid #1F2D3D",
              borderRadius: 10, color: "#E8EEF5", fontFamily: "'Inter', sans-serif", fontSize: 14,
              cursor: "pointer", textAlign: "left",
            }}>
              <MapPin size={15} color={i === stationIdx ? "#4FC3E8" : "#6E7F93"} />
              {s}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <Label>Units</Label>
        <div style={{ display: "flex", gap: 8 }}>
          {["mm", "in"].map((u) => (
            <button key={u} onClick={() => setUnit(u)} style={{
              flex: 1, padding: "10px 0", background: unit === u ? "#4FC3E8" : "transparent",
              border: "1px solid " + (unit === u ? "#4FC3E8" : "#1F2D3D"),
              borderRadius: 10, color: unit === u ? "#0A1118" : "#E8EEF5",
              fontFamily: "'JetBrains Mono', monospace", fontWeight: 500, cursor: "pointer",
            }}>{u}</button>
          ))}
        </div>
      </Card>

      <Card>
        <Label>Heavy Rainfall Alert Threshold — {threshold} mm/hr</Label>
        <input type="range" min={5} max={40} value={threshold}
          onChange={(e) => setThreshold(+e.target.value)}
          style={{ width: "100%", accentColor: "#4FC3E8" }} />
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#6E7F93", marginTop: 4 }}>
          <span>5</span><span>40</span>
        </div>
      </Card>

      <Card>
        <Label>About This Demo</Label>
        <p style={{ fontFamily: "'Inter', sans-serif", fontSize: 13, color: "#8694A8", lineHeight: 1.6, margin: 0 }}>
          This dashboard runs on simulated rainfall data to demonstrate the explainable AI framework's interface —
          forecast, historical accuracy, SHAP-style factor attribution, and uncertainty bands.
          Connect it to a trained model and live meteorological feed to move from demo to production.
        </p>
      </Card>
    </div>
  );
}

// ---------- shell ----------

const NAV = [
  { id: "forecast", label: "Forecast", icon: CloudRain },
  { id: "history", label: "History", icon: History },
  { id: "factors", label: "Factors", icon: Gauge },
  { id: "settings", label: "Settings", icon: Settings },
];

export default function App() {
  const [page, setPage] = useState("forecast");
  const [stationIdx, setStationIdx] = useState(0);
  const [unit, setUnit] = useState("mm");
  const [threshold, setThreshold] = useState(20);

  return (
    <div style={{
      minHeight: "100vh", background: "#0A1118", color: "#E8EEF5",
      fontFamily: "'Inter', sans-serif", display: "flex",
    }}>
      <style>{FONTS}</style>

      {/* sidebar */}
      <div style={{
        width: 220, borderRight: "1px solid #1F2D3D", padding: "24px 16px",
        display: "flex", flexDirection: "column", gap: 4, flexShrink: 0,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 8px 24px" }}>
          <CloudRain size={22} color="#4FC3E8" />
          <span style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 16 }}>RainXAI</span>
        </div>
        {NAV.map((n) => {
          const Icon = n.icon;
          const active = page === n.id;
          return (
            <button key={n.id} onClick={() => setPage(n.id)} style={{
              display: "flex", alignItems: "center", gap: 12, padding: "10px 12px",
              background: active ? "#16222F" : "transparent", border: "none",
              borderRadius: 10, color: active ? "#E8EEF5" : "#6E7F93",
              fontFamily: "'Inter', sans-serif", fontWeight: 500, fontSize: 14,
              cursor: "pointer", width: "100%", textAlign: "left",
            }}>
              <Icon size={17} strokeWidth={1.8} />
              {n.label}
              {active && <ChevronRight size={14} style={{ marginLeft: "auto" }} />}
            </button>
          );
        })}
        <div style={{ marginTop: "auto", padding: "16px 8px 0", fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#3F4F61", borderTop: "1px solid #1F2D3D" }}>
          DEMO MODE · SIMULATED DATA
        </div>
      </div>

      {/* main */}
      <div style={{ flex: 1, padding: "28px 32px", overflowY: "auto" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24, flexWrap: "wrap", gap: 12 }}>
          <div>
            <h1 style={{ fontFamily: "'Space Grotesk', sans-serif", fontSize: 24, fontWeight: 700, margin: 0 }}>
              {NAV.find((n) => n.id === page).label}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 6, color: "#6E7F93", fontSize: 13, marginTop: 4 }}>
              <MapPin size={13} /> {STATIONS[stationIdx]}
            </div>
          </div>
        </div>

        {page === "forecast" && <ForecastPage stationIdx={stationIdx} />}
        {page === "history" && <HistoryPage stationIdx={stationIdx} />}
        {page === "factors" && <FactorsPage stationIdx={stationIdx} />}
        {page === "settings" && (
          <SettingsPage stationIdx={stationIdx} setStationIdx={setStationIdx}
            unit={unit} setUnit={setUnit} threshold={threshold} setThreshold={setThreshold} />
        )}
      </div>
    </div>
  );
}
