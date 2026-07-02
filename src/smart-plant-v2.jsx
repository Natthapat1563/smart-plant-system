import { useState, useEffect, useRef, useCallback } from "react";

// ════════════════════════════════════════════════════════════
//  DESIGN TOKENS — Dual Theme System
// ════════════════════════════════════════════════════════════
const DARK = {
  bgRoot:    "#07130A",
  bgSurface: "#0E1F11",
  bgCard:    "#122615",
  bgElevate: "#183020",
  bgInput:   "#0A1C0D",
  border:    "#1C3820",
  borderFocus:"#2ECC71",
  glow:      "#00FF88",
  leaf:      "#2ECC71",
  soil:      "#F4A944",
  water:     "#4FC3F7",
  danger:    "#FF5252",
  warn:      "#FFB300",
  textPri:   "#E8F5E9",
  textSec:   "#7EC89A",
  textMuted: "#3D6B47",
  shadow:    "0 4px 24px rgba(0,0,0,0.6)",
  cardShadow:"0 2px 12px rgba(0,0,0,0.4)",
};

const LIGHT = {
  bgRoot:    "#F0F7F1",
  bgSurface: "#FFFFFF",
  bgCard:    "#F8FBF8",
  bgElevate: "#EDF5EE",
  bgInput:   "#E8F5E9",
  border:    "#C8E6C9",
  borderFocus:"#2E7D32",
  glow:      "#1B5E20",
  leaf:      "#2E7D32",
  soil:      "#E65100",
  water:     "#0277BD",
  danger:    "#C62828",
  warn:      "#E65100",
  textPri:   "#1B2E1D",
  textSec:   "#2E5733",
  textMuted: "#7BA07F",
  shadow:    "0 4px 24px rgba(0,0,0,0.08)",
  cardShadow:"0 2px 8px rgba(0,0,0,0.06)",
};

// ════════════════════════════════════════════════════════════
//  ESP32 SIMULATION ENGINE  (realistic loop timing)
// ════════════════════════════════════════════════════════════
const ESP32_LOOP_MS = 2000; // 2s loop like real ESP32
const PUMP_FILL_RATE  =  3.5; // %/tick when pump ON
const DRAIN_RATE      =  0.9; // %/tick natural drain

function makeSerialLog(msg, tag = "INFO") {
  const ts = new Date().toLocaleTimeString("th-TH", { hour12: false });
  return { ts, tag, msg, id: Math.random() };
}

// ════════════════════════════════════════════════════════════
//  COLLEGE LOGO SVG  (Chiangkham Technical College)
// ════════════════════════════════════════════════════════════
function CollegeLogo({ size = 64, glow = false, theme }) {
  const T = theme;
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <radialGradient id="crest-bg" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#8B0000" />
          <stop offset="100%" stopColor="#4A0000" />
        </radialGradient>
        {glow && (
          <filter id="glow-f">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        )}
      </defs>
      {/* outer ring */}
      <circle cx="50" cy="50" r="48" fill="none" stroke="#C9A84C" strokeWidth="2.5" />
      <circle cx="50" cy="50" r="44" fill="url(#crest-bg)" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="#C9A84C" strokeWidth="1" />
      {/* Dharma wheel */}
      <circle cx="50" cy="42" r="12" fill="none" stroke="#F4D03F" strokeWidth="2" />
      <circle cx="50" cy="42" r="3" fill="#F4D03F" />
      {[0,45,90,135,180,225,270,315].map((deg, i) => {
        const rad = (deg * Math.PI) / 180;
        return (
          <line key={i}
            x1={50 + 3 * Math.cos(rad)} y1={42 + 3 * Math.sin(rad)}
            x2={50 + 11 * Math.cos(rad)} y2={42 + 11 * Math.sin(rad)}
            stroke="#F4D03F" strokeWidth="1.5"
          />
        );
      })}
      {/* Decorative base */}
      <path d="M30 58 Q50 52 70 58 Q65 72 50 76 Q35 72 30 58Z"
        fill="#C9A84C" opacity="0.7" />
      <path d="M34 60 Q50 55 66 60 Q62 70 50 73 Q38 70 34 60Z"
        fill="#8B0000" opacity="0.9" />
      {/* Flame left */}
      <path d="M22 62 Q18 54 24 48 Q22 56 28 58 Q24 55 26 62Z" fill="#F4D03F" opacity="0.8"/>
      {/* Flame right */}
      <path d="M78 62 Q82 54 76 48 Q78 56 72 58 Q76 55 74 62Z" fill="#F4D03F" opacity="0.8"/>
      {/* ทุ สนิ ม label area */}
      <text x="50" y="71" textAnchor="middle" fill="#F4D03F"
        style={{ fontSize: 5, fontFamily: "serif", fontWeight: 700 }}>ทุ สนิ ม</text>
      {glow && <circle cx="50" cy="50" r="48" fill="none" stroke="#F4D03F" strokeWidth="0.5" opacity="0.5" filter="url(#glow-f)" />}
    </svg>
  );
}

// ════════════════════════════════════════════════════════════
//  SPLASH / BOOT SCREEN
// ════════════════════════════════════════════════════════════
function SplashScreen({ onDone, theme: T }) {
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState(0);
  // 0=logo in, 1=loading, 2=done
  const [lines, setLines] = useState([]);

  const BOOT_LINES = [
    { t: 300,  tag: "SYS",  msg: "Initializing ESP32 firmware bridge..." },
    { t: 600,  tag: "NET",  msg: "Connecting to Wi-Fi SSID: SmartFarm_2.4G" },
    { t: 900,  tag: "NET",  msg: "IP assigned: 192.168.1.42" },
    { t: 1200, tag: "FB",   msg: "Firebase Realtime DB connected ✓" },
    { t: 1500, tag: "SEN",  msg: "Sensor ADC calibration OK — range 0-100%" },
    { t: 1800, tag: "GPIO", msg: "Relay GPIO 26 initialized — pump STANDBY" },
    { t: 2100, tag: "APP",  msg: "Loading SmartPlant Dashboard v2.0..." },
    { t: 2400, tag: "OK",   msg: "System ready. Starting main loop." },
  ];

  useEffect(() => {
    BOOT_LINES.forEach(({ t, tag, msg }) => {
      setTimeout(() => setLines(l => [...l, { tag, msg }]), t);
    });
    // progress bar
    const step = setInterval(() => {
      setProgress(p => {
        if (p >= 100) { clearInterval(step); setTimeout(onDone, 400); return 100; }
        return Math.min(100, p + 4);
      });
    }, 100);
    return () => clearInterval(step);
  }, []);

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 9999,
      background: "#07130A",
      display: "flex", flexDirection: "column",
      alignItems: "center", justifyContent: "center",
      fontFamily: "'Courier New', monospace",
    }}>
      {/* Animated rings */}
      <div style={{ position: "relative", marginBottom: 24 }}>
        {[80, 96, 112].map((r, i) => (
          <div key={i} style={{
            position: "absolute",
            width: r, height: r,
            borderRadius: "50%",
            border: `1px solid ${i === 0 ? "#2ECC71" : "#1a3d22"}`,
            top: "50%", left: "50%",
            transform: "translate(-50%, -50%)",
            animation: `spin ${3 + i}s linear infinite`,
            opacity: 0.4 + i * 0.1,
          }} />
        ))}
        <div style={{ position: "relative", zIndex: 2 }}>
          <CollegeLogo size={80} glow theme={{ leaf: "#2ECC71" }} />
        </div>
      </div>

      <div style={{ color: "#2ECC71", fontSize: 22, fontWeight: 800, letterSpacing: 2, marginBottom: 4 }}>
        SMART PLANT
      </div>
      <div style={{ color: "#00FF88", fontSize: 13, letterSpacing: 4, marginBottom: 6 }}>
        WATERING SYSTEM
      </div>
      <div style={{ color: "#3D6B47", fontSize: 10, marginBottom: 24, letterSpacing: 1 }}>
        วิทยาลัยเทคนิคเชียงคำ • v2.0.0
      </div>

      {/* Progress bar */}
      <div style={{ width: 260, height: 4, background: "#1a3d22", borderRadius: 4, marginBottom: 16, overflow: "hidden" }}>
        <div style={{
          height: "100%", width: `${progress}%`,
          background: `linear-gradient(90deg, #2ECC71, #00FF88)`,
          borderRadius: 4,
          boxShadow: "0 0 8px #00FF8888",
          transition: "width 0.1s linear",
        }} />
      </div>
      <div style={{ color: "#3D6B47", fontSize: 10, marginBottom: 16 }}>{progress}% — Booting system</div>

      {/* Serial log */}
      <div style={{
        width: 340, maxHeight: 140, overflow: "hidden",
        background: "#050F07", border: "1px solid #1a3d22",
        borderRadius: 8, padding: "8px 12px",
      }}>
        {lines.slice(-6).map((l, i) => (
          <div key={i} style={{ fontSize: 9, color: l.tag === "OK" ? "#2ECC71" : l.tag === "NET" ? "#4FC3F7" : "#3D6B47", lineHeight: 1.6 }}>
            <span style={{ color: "#1a4a1a" }}>[{l.tag}]</span> {l.msg}
          </div>
        ))}
      </div>

      <style>{`
        @keyframes spin { from { transform: translate(-50%,-50%) rotate(0deg); } to { transform: translate(-50%,-50%) rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  TOAST NOTIFICATION SYSTEM
// ════════════════════════════════════════════════════════════
function ToastContainer({ toasts, onRemove }) {
  return (
    <div style={{ position: "fixed", top: 70, right: 12, zIndex: 8888, display: "flex", flexDirection: "column", gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} style={{
          background: t.type === "ok" ? "#0A2810" : t.type === "danger" ? "#2A0808" : "#1A1500",
          border: `1px solid ${t.type === "ok" ? "#2ECC71" : t.type === "danger" ? "#FF5252" : "#FFB300"}`,
          borderRadius: 10, padding: "10px 14px",
          maxWidth: 260, boxShadow: "0 4px 20px rgba(0,0,0,0.5)",
          animation: "slideIn 0.3s ease",
          display: "flex", alignItems: "flex-start", gap: 10,
        }}>
          <span style={{ fontSize: 16, flexShrink: 0 }}>
            {t.type === "ok" ? "✅" : t.type === "danger" ? "🚨" : "⚠️"}
          </span>
          <div style={{ flex: 1 }}>
            <div style={{ color: "#E8F5E9", fontSize: 12, fontWeight: 600, marginBottom: 2 }}>{t.title}</div>
            <div style={{ color: "#7EC89A", fontSize: 11 }}>{t.msg}</div>
          </div>
          <button onClick={() => onRemove(t.id)} style={{ background: "none", border: "none", color: "#3D6B47", cursor: "pointer", fontSize: 14, padding: 0 }}>✕</button>
        </div>
      ))}
      <style>{`@keyframes slideIn { from { opacity:0; transform:translateX(30px); } to { opacity:1; transform:translateX(0); } }`}</style>
    </div>
  );
}

// ════════════════════════════════════════════════════════════
//  GAUGE METER
// ════════════════════════════════════════════════════════════
function GaugeMeter({ value, size = 150, T }) {
  const pct  = Math.max(0, Math.min(1, value / 100));
  const r    = size / 2 - 18;
  const cx   = size / 2;
  const cy   = size / 2 + 8;
  const startDeg = -220, totalDeg = 260;
  const color = value < 30 ? T.danger : value < 55 ? T.warn : T.glow;

  const arc = (start, end) => {
    const s = (start * Math.PI) / 180;
    const e = (end   * Math.PI) / 180;
    const x1 = cx + r * Math.cos(s - Math.PI / 2);
    const y1 = cy + r * Math.sin(s - Math.PI / 2);
    const x2 = cx + r * Math.cos(e - Math.PI / 2);
    const y2 = cy + r * Math.sin(e - Math.PI / 2);
    const large = (end - start) > 180 ? 1 : 0;
    return `M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`;
  };

  const fillEnd = startDeg + 360 + pct * totalDeg; // corrected angle
  const adjustedStart = 360 + startDeg; // = 140
  const adjustedEnd   = adjustedStart + pct * totalDeg;

  return (
    <svg width={size} height={size * 0.82} viewBox={`0 0 ${size} ${size * 0.82}`} style={{ overflow: "visible" }}>
      <defs>
        <filter id="gauge-glow">
          <feGaussianBlur stdDeviation="2.5" result="blur"/>
          <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
        </filter>
      </defs>
      {/* Track */}
      <path d={arc(140, 140 + 260)} fill="none" stroke={T.bgElevate} strokeWidth="12" strokeLinecap="round"/>
      {/* Segments color hint */}
      <path d={arc(140, 140 + 80)} fill="none" stroke={T.danger} strokeWidth="3" strokeLinecap="round" opacity="0.3"/>
      <path d={arc(140 + 80, 140 + 160)} fill="none" stroke={T.warn} strokeWidth="3" strokeLinecap="round" opacity="0.3"/>
      <path d={arc(140 + 160, 140 + 260)} fill="none" stroke={T.glow} strokeWidth="3" strokeLinecap="round" opacity="0.3"/>
      {/* Fill */}
      {pct > 0 && (
        <path d={arc(140, adjustedEnd)} fill="none" stroke={color} strokeWidth="12" strokeLinecap="round"
          style={{ filter: `drop-shadow(0 0 6px ${color})` }}/>
      )}
      {/* Center value */}
      <text x={cx} y={cy + 2} textAnchor="middle" fill={color}
        style={{ fontSize: 32, fontWeight: 900, fontFamily: "monospace" }}>{Math.round(value)}</text>
      <text x={cx} y={cy + 18} textAnchor="middle" fill={T.textSec}
        style={{ fontSize: 11 }}>%  ความชื้น</text>
    </svg>
  );
}

// ════════════════════════════════════════════════════════════
//  SPARKLINE
// ════════════════════════════════════════════════════════════
function SparkLine({ data, color, w = 300, h = 72, showDots = true }) {
  if (!data || data.length < 2) return null;
  const max = Math.max(...data), min = Math.min(...data);
  const range = max - min || 1;
  const pad = 6;
  const pts = data.map((v, i) => ({
    x: pad + (i / (data.length - 1)) * (w - pad * 2),
    y: h - pad - ((v - min) / range) * (h - pad * 2),
  }));
  const poly = pts.map(p => `${p.x},${p.y}`).join(" ");
  const area = `${pts[0].x},${h} ${poly} ${pts[pts.length-1].x},${h}`;
  const gid = `g${color.replace("#","")}`;
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ overflow: "visible" }}>
      <defs>
        <linearGradient id={gid} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.4"/>
          <stop offset="100%" stopColor={color} stopOpacity="0.02"/>
        </linearGradient>
      </defs>
      <polygon points={area} fill={`url(#${gid})`}/>
      <polyline points={poly} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
      {showDots && pts.map((p, i) => (
        <circle key={i} cx={p.x} cy={p.y} r={i === pts.length - 1 ? 4 : 2}
          fill={i === pts.length - 1 ? color : "none"}
          stroke={color} strokeWidth={i === pts.length - 1 ? 0 : 1}
          opacity={0.6}/>
      ))}
    </svg>
  );
}

// ════════════════════════════════════════════════════════════
//  DATA
// ════════════════════════════════════════════════════════════
const DAYS = ["11/05","12/05","13/05","14/05","15/05","16/05","17/05"];
const HISTORY = DAYS.map((date, i) => ({
  date,
  moisture: Math.round(35 + Math.sin(i * 0.9) * 22 + Math.random() * 8),
  temp: parseFloat((27.5 + Math.sin(i * 0.5) * 2.5).toFixed(1)),
  watered: i % 2 === 1,
}));

const FB_LOG_INIT = [
  { date:"17/05/2024", time:"08:00:00", moist:45, pump:"ปิด" },
  { date:"17/05/2024", time:"09:00:00", moist:28, pump:"เปิด" },
  { date:"17/05/2024", time:"09:05:00", moist:35, pump:"เปิด" },
  { date:"17/05/2024", time:"09:10:00", moist:52, pump:"ปิด" },
  { date:"17/05/2024", time:"10:00:00", moist:48, pump:"ปิด" },
];

// ════════════════════════════════════════════════════════════
//  MAIN APP
// ════════════════════════════════════════════════════════════
export default function SmartPlantV2() {
  const [splashDone, setSplashDone] = useState(false);
  const [dark, setDark] = useState(true);
  const T = dark ? DARK : LIGHT;

  // Sensor state
  const [moisture,    setMoisture]    = useState(48);
  const [temp,        setTemp]        = useState(28.6);
  const [humidity,    setHumidity]    = useState(64);
  const [waterLevel,  setWaterLevel]  = useState(78);
  const [pumpOn,      setPumpOn]      = useState(false);
  const [mode,        setMode]        = useState("auto");
  const [threshold,   setThreshold]   = useState(30);
  const [tab,         setTab]         = useState("dashboard");

  // UI state
  const [toasts,       setToasts]      = useState([]);
  const [serialLog,    setSerialLog]   = useState([
    makeSerialLog("ESP32 booted — main loop started", "SYS"),
    makeSerialLog("Sensor read: moisture=48% temp=28.6°C", "SEN"),
  ]);
  const [fbLog,        setFbLog]       = useState(FB_LOG_INIT);
  const [chartData,    setChartData]   = useState(HISTORY.map(h => h.moisture));
  const loopRef = useRef(null);
  const tickRef = useRef(0);

  // ── Toast helper ──────────────────────────────────────────
  const toast = useCallback((type, title, msg) => {
    const id = Date.now();
    setToasts(t => [...t.slice(-3), { id, type, title, msg }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 4500);
  }, []);

  // ── ESP32 Loop Simulation ─────────────────────────────────
  useEffect(() => {
    loopRef.current = setInterval(() => {
      tickRef.current += 1;
      const tick = tickRef.current;

      setMoisture(prev => {
        const next = pumpOn
          ? Math.min(100, prev + PUMP_FILL_RATE)
          : Math.max(0,   prev - DRAIN_RATE);
        const rounded = Math.round(next * 10) / 10;

        // Auto pump logic
        if (mode === "auto") {
          if (rounded <= threshold && !pumpOn) {
            setPumpOn(true);
            toast("warn", "⚡ เปิดปั๊มอัตโนมัติ", `ความชื้น ${rounded}% ต่ำกว่าเกณฑ์ ${threshold}%`);
            setSerialLog(l => [makeSerialLog(`AUTO: moisture=${rounded}% < ${threshold}% → pump ON`, "GPIO"), ...l.slice(0,29)]);
          } else if (rounded >= threshold + 22 && pumpOn) {
            setPumpOn(false);
            toast("ok", "✅ รดน้ำสำเร็จ", `ความชื้นอยู่ที่ ${rounded}% — ปิดปั๊ม`);
            setSerialLog(l => [makeSerialLog(`AUTO: moisture=${rounded}% ≥ ${threshold + 22}% → pump OFF`, "GPIO"), ...l.slice(0,29)]);
          }
        }

        // Serial log every 3 ticks
        if (tick % 3 === 0) {
          setSerialLog(l => [
            makeSerialLog(`Sensor: moisture=${rounded}% temp=${(28 + Math.sin(tick*0.2)).toFixed(1)}°C pump=${pumpOn ? "ON" : "OFF"}`, "SEN"),
            ...l.slice(0, 29),
          ]);
        }

        // Firebase log every 8 ticks
        if (tick % 8 === 0) {
          const now = new Date();
          const newRow = {
            date: now.toLocaleDateString("th-TH", { day:"2-digit", month:"2-digit", year:"2-digit" }),
            time: now.toLocaleTimeString("th-TH", { hour12: false }),
            moist: Math.round(rounded),
            pump: pumpOn ? "เปิด" : "ปิด",
          };
          setFbLog(l => [newRow, ...l.slice(0, 19)]);
        }

        // Chart data update every 5 ticks
        if (tick % 5 === 0) {
          setChartData(d => [...d.slice(1), Math.round(rounded)]);
        }

        return rounded;
      });

      // temp / humidity drift
      setTemp(t => Math.max(20, Math.min(40, parseFloat((t + (Math.random() - 0.5) * 0.3).toFixed(1)))));
      setHumidity(h => Math.round(Math.max(30, Math.min(95, h + (Math.random() - 0.5) * 1.5))));
      setWaterLevel(w => pumpOn ? Math.max(0, w - 0.3) : Math.min(100, w + 0.05));

    }, ESP32_LOOP_MS);

    return () => clearInterval(loopRef.current);
  }, [pumpOn, mode, threshold, toast]);

  // ── Colors computed ───────────────────────────────────────
  const mColor = moisture < 30 ? T.danger : moisture < 55 ? T.warn : T.glow;
  const wColor = waterLevel < 20 ? T.danger : waterLevel < 40 ? T.warn : T.water;

  // ── Shared style helpers ──────────────────────────────────
  const card = (extra = {}) => ({
    background: T.bgCard,
    border: `1px solid ${T.border}`,
    borderRadius: 16,
    padding: 18,
    boxShadow: T.cardShadow,
    ...extra,
  });

  const label = { color: T.textMuted, fontSize: 11, textTransform: "uppercase", letterSpacing: "0.7px", fontWeight: 700, marginBottom: 8 };

  const bigVal = (color) => ({
    fontSize: 36, fontWeight: 900, color: color || T.textPri,
    lineHeight: 1, fontVariantNumeric: "tabular-nums",
  });

  const btn = (active, variant = "leaf") => {
    const vMap = { leaf: T.leaf, glow: T.glow, danger: T.danger, muted: T.textMuted };
    const ac = vMap[variant] || T.leaf;
    return {
      padding: "9px 18px", borderRadius: 10, border: `1.5px solid ${active ? ac : T.border}`,
      cursor: "pointer", fontWeight: 700, fontSize: 13,
      background: active ? `${ac}22` : "transparent",
      color: active ? ac : T.textMuted,
      transition: "all 0.2s",
      boxShadow: active ? `0 0 12px ${ac}33` : "none",
    };
  };

  const flex = (extra = {}) => ({ display: "flex", alignItems: "center", ...extra });

  // ════════════════════════════════════════════════════════
  //  TAB: DASHBOARD
  // ════════════════════════════════════════════════════════
  const renderDashboard = () => (
    <div style={{ padding: "16px 16px 80px" }}>
      {/* Top metric row */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 14 }}>
        {/* Moisture gauge */}
        <div style={{ ...card(), textAlign: "center", gridColumn: "span 1" }}>
          <div style={label}>🌱 ความชื้นดิน</div>
          <GaugeMeter value={moisture} size={148} T={T} />
          <div style={{ fontSize: 11, color: mColor, fontWeight: 700, marginTop: 4 }}>
            {moisture < 30 ? "🚨 แห้งเกิน" : moisture > 78 ? "💧 ชื้นเกินไป" : "✅ ปกติ"}
          </div>
        </div>

        {/* Right column metrics */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Temp */}
          <div style={card({ flex: 1 })}>
            <div style={label}>🌡 อุณหภูมิ</div>
            <div style={flex({ gap: 6 })}>
              <span style={bigVal(T.soil)}>{temp}</span>
              <span style={{ color: T.textSec, fontSize: 16 }}>°C</span>
            </div>
          </div>
          {/* Humidity */}
          <div style={card({ flex: 1 })}>
            <div style={label}>💨 ความชื้นอากาศ</div>
            <div style={flex({ gap: 6 })}>
              <span style={bigVal(T.water)}>{humidity}</span>
              <span style={{ color: T.textSec, fontSize: 16 }}>%</span>
            </div>
          </div>
        </div>

        {/* Water level + pump */}
        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {/* Water tank level */}
          <div style={card({ flex: 1 })}>
            <div style={label}>🪣 ถังน้ำ</div>
            <div style={flex({ gap: 8, marginBottom: 8 })}>
              <span style={bigVal(wColor)}>{Math.round(waterLevel)}</span>
              <span style={{ color: T.textSec, fontSize: 16 }}>%</span>
            </div>
            <div style={{ height: 6, background: T.bgElevate, borderRadius: 4, overflow: "hidden" }}>
              <div style={{ height: "100%", width: `${waterLevel}%`, background: wColor, borderRadius: 4, transition: "width 0.5s" }} />
            </div>
          </div>
          {/* Pump status */}
          <div style={card({ flex: 1, textAlign: "center" })}>
            <div style={label}>⚡ ปั๊มน้ำ</div>
            <div style={{
              width: 52, height: 52, borderRadius: "50%", margin: "0 auto 6px",
              background: pumpOn ? `${T.glow}22` : T.bgElevate,
              border: `2px solid ${pumpOn ? T.glow : T.border}`,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22,
              boxShadow: pumpOn ? `0 0 16px ${T.glow}66` : "none",
              transition: "all 0.4s",
            }}>💧</div>
            <div style={{ fontSize: 12, fontWeight: 700, color: pumpOn ? T.glow : T.textMuted }}>
              {pumpOn ? "กำลังรดน้ำ" : "หยุด"}
            </div>
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={card({ marginBottom: 14 })}>
        <div style={{ ...flex({ justifyContent: "space-between", marginBottom: 12 }) }}>
          <div style={{ color: T.textPri, fontWeight: 700, fontSize: 13 }}>📈 ความชื้นย้อนหลัง (Real-time)</div>
          <div style={{ fontSize: 10, color: T.textMuted }}>อัปเดตทุก {ESP32_LOOP_MS / 1000}s</div>
        </div>
        <SparkLine data={chartData} color={T.glow} w={460} h={80} />
        <div style={{ ...flex({ gap: 20, marginTop: 8 }) }}>
          {[
            { label: "สูงสุด", val: Math.max(...chartData) + "%", color: T.glow },
            { label: "ต่ำสุด",  val: Math.min(...chartData) + "%", color: T.danger },
            { label: "เฉลี่ย",  val: Math.round(chartData.reduce((a, b) => a + b, 0) / chartData.length) + "%", color: T.soil },
          ].map((s, i) => (
            <div key={i} style={{ fontSize: 11 }}>
              <span style={{ color: T.textMuted }}>{s.label}: </span>
              <span style={{ color: s.color, fontWeight: 700 }}>{s.val}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Weekly table */}
      <div style={card()}>
        <div style={{ color: T.textPri, fontWeight: 700, fontSize: 13, marginBottom: 10 }}>📅 รายงานรายวัน 7 วัน</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1.2fr 0.8fr", gap: 6, borderBottom: `1px solid ${T.border}`, paddingBottom: 6, marginBottom: 6 }}>
          {["วัน", "ความชื้น", "อุณหภูมิ", "รดน้ำ"].map(h => (
            <div key={h} style={{ color: T.textMuted, fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</div>
          ))}
        </div>
        {HISTORY.map((row, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1.2fr 1.2fr 0.8fr", gap: 6, padding: "7px 0", borderBottom: `1px solid ${T.bgElevate}`, fontSize: 12 }}>
            <span style={{ color: T.textSec }}>{row.date}</span>
            <span style={{ color: row.moisture < 30 ? T.danger : T.glow, fontWeight: 600 }}>{row.moisture}%</span>
            <span style={{ color: T.soil }}>{row.temp}°C</span>
            <span>{row.watered ? "✅" : "—"}</span>
          </div>
        ))}
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  //  TAB: CONTROL
  // ════════════════════════════════════════════════════════
  const renderControl = () => (
    <div style={{ padding: "16px 16px 80px", display: "flex", flexDirection: "column", gap: 14 }}>
      {/* Mode toggle */}
      <div style={card()}>
        <div style={label}>🤖 โหมดการทำงาน</div>
        <div style={{ display: "flex", gap: 10, marginBottom: 12 }}>
          <button style={{ ...btn(mode === "auto", "glow"), flex: 1 }} onClick={() => { setMode("auto"); toast("ok", "Auto Mode", "ระบบควบคุมอัตโนมัติเปิดใช้งาน"); }}>
            🤖 Auto
          </button>
          <button style={{ ...btn(mode === "manual", "leaf"), flex: 1 }} onClick={() => { setMode("manual"); toast("ok", "Manual Mode", "คุณสามารถควบคุมปั๊มด้วยตนเอง"); }}>
            🖐 Manual
          </button>
        </div>
        <div style={{ color: T.textMuted, fontSize: 11, background: T.bgElevate, borderRadius: 8, padding: "8px 12px" }}>
          {mode === "auto"
            ? `🤖 ระบบจะเปิดปั๊มเมื่อความชื้น < ${threshold}% และปิดเมื่อ ≥ ${threshold + 22}%`
            : "🖐 คุณควบคุมปั๊มด้วยตนเอง ระบบ auto ถูกระงับชั่วคราว"}
        </div>
      </div>

      {/* Threshold */}
      <div style={card()}>
        <div style={label}>🎚 ค่าเกณฑ์ความชื้น (Auto)</div>
        <div style={{ ...flex({ gap: 10, marginBottom: 10 }) }}>
          <span style={{ color: T.textSec, fontSize: 13 }}>เปิดปั๊มเมื่อ &lt;</span>
          <span style={{ fontSize: 28, fontWeight: 900, color: T.soil }}>{threshold}%</span>
        </div>
        <input type="range" min={10} max={60} value={threshold}
          onChange={e => setThreshold(Number(e.target.value))}
          style={{ width: "100%", accentColor: T.soil, cursor: "pointer", height: 6 }}
        />
        <div style={{ display: "flex", justifyContent: "space-between", color: T.textMuted, fontSize: 10, marginTop: 4 }}>
          <span>แห้งมาก (10%)</span><span>ชุ่มพอดี (60%)</span>
        </div>
      </div>

      {/* Manual pump */}
      <div style={card()}>
        <div style={label}>💧 ควบคุมปั๊มน้ำโดยตรง</div>
        <div style={{ display: "flex", gap: 12, marginBottom: 10 }}>
          <button
            style={{
              flex: 1, padding: "14px", borderRadius: 12, border: "none", cursor: mode === "manual" ? "pointer" : "not-allowed",
              background: mode === "manual" && !pumpOn ? `${T.glow}22` : T.bgElevate,
              color: mode === "manual" && !pumpOn ? T.glow : T.textMuted,
              fontWeight: 700, fontSize: 15,
              boxShadow: mode === "manual" && !pumpOn ? `0 0 14px ${T.glow}44` : "none",
              opacity: mode !== "manual" ? 0.45 : 1,
              border: `1.5px solid ${mode === "manual" && !pumpOn ? T.glow : T.border}`,
              transition: "all 0.2s",
            }}
            disabled={mode !== "manual"}
            onClick={() => { setPumpOn(true); toast("ok", "เปิดปั๊ม", "ปั๊มน้ำกำลังทำงาน"); }}
          >💧 เปิดน้ำ</button>
          <button
            style={{
              flex: 1, padding: "14px", borderRadius: 12, border: "none", cursor: mode === "manual" ? "pointer" : "not-allowed",
              background: mode === "manual" && pumpOn ? `${T.danger}22` : T.bgElevate,
              color: mode === "manual" && pumpOn ? T.danger : T.textMuted,
              fontWeight: 700, fontSize: 15,
              boxShadow: mode === "manual" && pumpOn ? `0 0 14px ${T.danger}44` : "none",
              opacity: mode !== "manual" ? 0.45 : 1,
              border: `1.5px solid ${mode === "manual" && pumpOn ? T.danger : T.border}`,
              transition: "all 0.2s",
            }}
            disabled={mode !== "manual"}
            onClick={() => { setPumpOn(false); toast("ok", "ปิดปั๊ม", "หยุดการรดน้ำแล้ว"); }}
          >⛔ ปิดน้ำ</button>
        </div>
        {mode !== "manual" && (
          <div style={{ color: T.textMuted, fontSize: 11, textAlign: "center" }}>
            ⚠️ สวิตช์เป็น Manual Mode ก่อนเพื่อควบคุมด้วยตนเอง
          </div>
        )}
      </div>

      {/* Live values */}
      <div style={card()}>
        <div style={label}>📊 ค่าเซ็นเซอร์ปัจจุบัน</div>
        {[
          { icon: "🌱", name: "ความชื้นดิน",    val: `${Math.round(moisture)}%`,   color: mColor },
          { icon: "🌡", name: "อุณหภูมิ",       val: `${temp} °C`,                color: T.soil },
          { icon: "💨", name: "ความชื้นอากาศ",  val: `${humidity}%`,              color: T.water },
          { icon: "🪣", name: "ระดับน้ำในถัง",  val: `${Math.round(waterLevel)}%`, color: wColor },
          { icon: "⚡", name: "สถานะปั๊ม",      val: pumpOn ? "ON" : "OFF",       color: pumpOn ? T.glow : T.textMuted },
          { icon: "🤖", name: "โหมด",           val: mode === "auto" ? "Auto" : "Manual", color: T.textSec },
        ].map((row, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.bgElevate}`, alignItems: "center" }}>
            <span style={{ color: T.textMuted, fontSize: 12 }}>{row.icon} {row.name}</span>
            <span style={{ color: row.color, fontWeight: 700, fontSize: 13, fontFamily: "monospace" }}>{row.val}</span>
          </div>
        ))}
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  //  TAB: SERIAL MONITOR
  // ════════════════════════════════════════════════════════
  const renderSerial = () => (
    <div style={{ padding: "16px 16px 80px" }}>
      <div style={card({ marginBottom: 14 })}>
        <div style={{ ...flex({ justifyContent: "space-between", marginBottom: 10 }) }}>
          <div style={{ color: T.textPri, fontWeight: 700, fontSize: 13 }}>💻 ESP32 Serial Monitor</div>
          <div style={{ ...flex({ gap: 6 }) }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: T.glow, boxShadow: `0 0 6px ${T.glow}` }} />
            <span style={{ color: T.glow, fontSize: 11 }}>LIVE {ESP32_LOOP_MS / 1000}s loop</span>
          </div>
        </div>
        <div style={{
          background: dark ? "#050F07" : "#F0F4F0",
          border: `1px solid ${T.border}`,
          borderRadius: 10, padding: 12,
          fontFamily: "'Courier New', monospace",
          fontSize: 11,
          maxHeight: 400, overflowY: "auto",
        }}>
          {serialLog.map((l, i) => (
            <div key={l.id} style={{
              color: l.tag === "SEN" ? T.textSec : l.tag === "GPIO" ? T.glow : l.tag === "FB" ? T.water : T.textMuted,
              lineHeight: 1.7, borderBottom: `1px solid ${T.bgElevate}`,
            }}>
              <span style={{ color: T.textMuted }}>[{l.ts}]</span>
              <span style={{ color: T.leaf, margin: "0 6px" }}>[{l.tag}]</span>
              {l.msg}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 8, fontSize: 10, color: T.textMuted }}>
          Baud: 115200 • Port: USB CDC • Board: ESP32 DevKit V1
        </div>
      </div>

      {/* ESP32 Code Snippet */}
      <div style={card()}>
        <div style={{ color: T.textPri, fontWeight: 700, fontSize: 13, marginBottom: 10 }}>📋 ESP32 Loop Logic</div>
        <div style={{
          background: dark ? "#050F07" : "#F5F5F5", borderRadius: 10,
          padding: 14, fontFamily: "monospace", fontSize: 10.5,
          color: dark ? "#A5D6A7" : "#1B3020", overflowX: "auto",
          border: `1px solid ${T.border}`,
        }}>
{`void loop() {
  // อ่านค่าเซ็นเซอร์ทุก 2 วินาที
  float moisture = readMoisture();  // 0-100%
  float temp     = readDHT22_Temp();
  float humidity = readDHT22_Humid();

  // ส่งข้อมูลขึ้น Firebase
  db.set("/sensor/moisture", moisture);
  db.set("/sensor/temp",     temp);
  db.set("/sensor/pump",     pumpState);

  // Auto control logic
  if (autoMode) {
    if (moisture < THRESHOLD && !pumpOn) {
      digitalWrite(RELAY_PIN, HIGH); // เปิดปั๊ม
      pumpOn = true;
    } else if (moisture >= THRESHOLD + 22 && pumpOn) {
      digitalWrite(RELAY_PIN, LOW);  // ปิดปั๊ม
      pumpOn = false;
    }
  }

  Serial.printf("[SEN] moisture=%.1f temp=%.1f\\n",
                moisture, temp);
  delay(${ESP32_LOOP_MS}); // loop delay
}`}
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  //  TAB: FIREBASE
  // ════════════════════════════════════════════════════════
  const renderFirebase = () => (
    <div style={{ padding: "16px 16px 80px" }}>
      <div style={card({ marginBottom: 14 })}>
        <div style={{ ...flex({ justifyContent: "space-between", marginBottom: 12 }) }}>
          <div style={{ color: T.textPri, fontWeight: 700, fontSize: 13 }}>☁️ Firebase Realtime Log</div>
          <div style={{ fontSize: 10, color: T.water }}>● Live sync</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 0.8fr", gap: 6, borderBottom: `1px solid ${T.border}`, paddingBottom: 6, marginBottom: 6 }}>
          {["วันที่", "เวลา", "ความชื้น", "ปั๊ม"].map(h => (
            <div key={h} style={{ color: T.textMuted, fontSize: 10, fontWeight: 700, textTransform: "uppercase" }}>{h}</div>
          ))}
        </div>
        {fbLog.slice(0, 12).map((r, i) => (
          <div key={i} style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 0.8fr", gap: 6, padding: "7px 0", borderBottom: `1px solid ${T.bgElevate}`, fontSize: 11.5 }}>
            <span style={{ color: T.textSec, fontFamily: "monospace" }}>{r.date}</span>
            <span style={{ color: T.textMuted, fontFamily: "monospace" }}>{r.time}</span>
            <span style={{ color: r.moist < 30 ? T.danger : T.glow, fontWeight: 700 }}>{r.moist}%</span>
            <span style={{ color: r.pump === "เปิด" ? T.glow : T.textMuted, fontWeight: 600, fontSize: 11 }}>
              {r.pump === "เปิด" ? "⚡ เปิด" : "○ ปิด"}
            </span>
          </div>
        ))}
        <div style={{ marginTop: 10, fontSize: 10, color: T.textMuted }}>
          แสดง {Math.min(12, fbLog.length)} รายการล่าสุด จากทั้งหมด {fbLog.length} รายการ
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  //  TAB: ABOUT
  // ════════════════════════════════════════════════════════
  const renderAbout = () => (
    <div style={{ padding: "16px 16px 80px" }}>
      {/* College Header */}
      <div style={{ ...card({ textAlign: "center", marginBottom: 14 }) }}>
        <div style={{ display: "flex", justifyContent: "center", marginBottom: 14 }}>
          <div style={{
            background: "radial-gradient(circle, #8B0000, #3A0000)",
            borderRadius: "50%", padding: 8,
            boxShadow: "0 0 20px #C9A84C66",
            border: "2px solid #C9A84C",
          }}>
            <CollegeLogo size={80} glow theme={T} />
          </div>
        </div>
        <div style={{ fontWeight: 900, fontSize: 18, color: "#C9A84C", marginBottom: 2 }}>
          วิทยาลัยเทคนิคเชียงคำ
        </div>
        <div style={{ color: T.textSec, fontSize: 12, letterSpacing: 1 }}>Chiangkham Technical College</div>
        <div style={{ color: T.textMuted, fontSize: 10, marginTop: 4 }}>ทุ สนิ ม • สังกัด สอศ.</div>
      </div>

      {/* Student card */}
      <div style={{ ...card({ marginBottom: 14 }), background: "linear-gradient(135deg, #C0392B 0%, #96281B 100%)", border: "2px solid #C9A84C" }}>
        <div style={{ color: "#F4D03F", fontWeight: 800, fontSize: 13, marginBottom: 10, textAlign: "center" }}>
          บัตรนักศึกษา
        </div>
        {[
          { label: "ชื่อ-สกุล",       val: "นายณัฐพัฒน์  อ่อนนวล" },
          { label: "รหัสนักศึกษา",    val: "68319100006" },
          { label: "ระดับ",            val: "ประกาศนียบัตรวิชาชีพชั้นสูง" },
          { label: "กลุ่มอาชีพ",       val: "ธุรกิจดิจิทัลและพาณิชย์อิเล็กทรอนิกส์" },
          { label: "สาขาวิชา",         val: "เทคโนโลยีธุรกิจดิจิทัล" },
          { label: "วันออกบัตร",       val: "19 พ.ค. 2568" },
          { label: "วันหมดอายุ",       val: "30 เมษายน 2570" },
        ].map((row, i) => (
          <div key={i} style={{ display: "flex", justifyContent: "space-between", padding: "6px 0", borderBottom: "1px solid rgba(255,255,255,0.1)", fontSize: 11.5 }}>
            <span style={{ color: "rgba(255,255,255,0.6)" }}>{row.label}</span>
            <span style={{ color: "#FFFFFF", fontWeight: 600, textAlign: "right", maxWidth: "60%" }}>{row.val}</span>
          </div>
        ))}
      </div>

      {/* Project info */}
      <div style={card({ marginBottom: 14 })}>
        <div style={{ ...label, marginBottom: 12 }}>📋 ข้อมูลโปรเจ็ค</div>
        {[
          { label: "ชื่อโปรเจ็ค", val: "ระบบวัดความชื้นดินและรดน้ำอัตโนมัติผ่านแอปพลิเคชัน" },
          { label: "ครูที่ปรึกษา", val: "กันตภณ วาวงศ์มูล" },
          { label: "ปีการศึกษา",  val: "2568" },
          { label: "Version",    val: "2.0.0 — Enhanced Edition" },
        ].map((row, i) => (
          <div key={i} style={{ marginBottom: 12 }}>
            <div style={{ color: T.textMuted, fontSize: 11 }}>{row.label}</div>
            <div style={{ color: T.textPri, fontSize: 13, fontWeight: 600, marginTop: 2 }}>{row.val}</div>
          </div>
        ))}
      </div>

      {/* Tech stack */}
      <div style={card()}>
        <div style={label}>🛠 Technology Stack</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          {[
            { cat: "⚙️ Hardware", items: ["ESP32 DevKit V1", "Capacitive Soil Sensor", "DHT22 Temp/Humid", "Relay Module 1CH", "Water Pump 12V", "OLED Display (opt)"] },
            { cat: "💻 Software", items: ["Arduino IDE", "Firebase Realtime DB", "Flutter Mobile App", "Wi-Fi 2.4GHz", "React Web Dashboard", "Cloud Run (GCP)"] },
          ].map((col, i) => (
            <div key={i}>
              <div style={{ color: T.leaf, fontSize: 11, fontWeight: 800, marginBottom: 8 }}>{col.cat}</div>
              {col.items.map((item, j) => (
                <div key={j} style={{ color: T.textSec, fontSize: 11.5, marginBottom: 5, display: "flex", alignItems: "center", gap: 5 }}>
                  <span style={{ color: T.textMuted, fontSize: 9 }}>▸</span>{item}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  // ════════════════════════════════════════════════════════
  //  RENDER
  // ════════════════════════════════════════════════════════
  const TABS = [
    { id: "dashboard", icon: "🌿", label: "Dashboard" },
    { id: "control",   icon: "🎛",  label: "ควบคุม" },
    { id: "serial",    icon: "💻",  label: "Serial" },
    { id: "firebase",  icon: "☁️",  label: "Log" },
    { id: "about",     icon: "📋",  label: "เกี่ยวกับ" },
  ];

  if (!splashDone) {
    return <SplashScreen onDone={() => setSplashDone(true)} theme={T} />;
  }

  return (
    <div style={{ minHeight: "100vh", background: T.bgRoot, color: T.textPri, fontFamily: "'Segoe UI', 'Noto Sans Thai', sans-serif", fontSize: 14 }}>

      <style>{`
        * { box-sizing: border-box; margin: 0; padding: 0; }
        input[type=range] { -webkit-appearance: none; background: transparent; }
        input[type=range]::-webkit-slider-runnable-track { height: 6px; background: ${T.bgElevate}; border-radius: 4px; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 20px; height: 20px; border-radius: 50%; background: ${T.soil}; margin-top: -7px; cursor: pointer; box-shadow: 0 0 8px ${T.soil}88; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${T.border}; border-radius: 4px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }
      `}</style>

      {/* ── Header ── */}
      <header style={{
        position: "sticky", top: 0, zIndex: 100,
        background: T.bgSurface,
        borderBottom: `1px solid ${T.border}`,
        padding: "0 16px",
        height: 56,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        boxShadow: T.shadow,
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <CollegeLogo size={34} theme={T} />
          <div>
            <div style={{ fontWeight: 800, fontSize: 15, color: T.textPri, lineHeight: 1.1 }}>SmartPlant</div>
            <div style={{ fontSize: 9, color: T.textMuted, letterSpacing: 1 }}>WATERING SYSTEM v2</div>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Live indicator */}
          <div style={{ display: "flex", alignItems: "center", gap: 5, background: T.bgElevate, borderRadius: 20, padding: "4px 10px", border: `1px solid ${T.border}` }}>
            <div style={{ width: 7, height: 7, borderRadius: "50%", background: T.glow, boxShadow: `0 0 5px ${T.glow}`, animation: "pulse 1.4s ease-in-out infinite" }} />
            <span style={{ fontSize: 10, color: T.textSec }}>{Math.round(moisture)}%</span>
          </div>
          {/* Theme toggle */}
          <button onClick={() => setDark(!dark)} style={{
            background: T.bgElevate, border: `1px solid ${T.border}`,
            borderRadius: 20, padding: "5px 12px", cursor: "pointer",
            color: T.textSec, fontSize: 13,
          }}>
            {dark ? "☀️" : "🌙"}
          </button>
        </div>
      </header>

      {/* ── Toast ── */}
      <ToastContainer toasts={toasts} onRemove={id => setToasts(t => t.filter(x => x.id !== id))} />

      {/* ── Content ── */}
      <main style={{ paddingBottom: 64, animation: "fadeUp 0.3s ease" }}>
        {tab === "dashboard" && renderDashboard()}
        {tab === "control"   && renderControl()}
        {tab === "serial"    && renderSerial()}
        {tab === "firebase"  && renderFirebase()}
        {tab === "about"     && renderAbout()}
      </main>

      {/* ── Bottom Nav ── */}
      <nav style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100,
        background: T.bgSurface, borderTop: `1px solid ${T.border}`,
        display: "flex", padding: "8px 0 10px",
        boxShadow: `0 -4px 20px ${dark ? "rgba(0,0,0,0.5)" : "rgba(0,0,0,0.08)"}`,
      }}>
        {TABS.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{
            flex: 1, background: "none", border: "none", cursor: "pointer",
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            padding: "2px 0",
          }}>
            <span style={{ fontSize: 18, lineHeight: 1 }}>{t.icon}</span>
            <span style={{
              fontSize: 9, fontWeight: tab === t.id ? 800 : 400,
              color: tab === t.id ? T.leaf : T.textMuted,
              transition: "color 0.2s",
            }}>{t.label}</span>
            {tab === t.id && (
              <div style={{ width: 20, height: 2, background: T.leaf, borderRadius: 2, marginTop: 1, boxShadow: `0 0 6px ${T.leaf}` }} />
            )}
          </button>
        ))}
      </nav>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50%       { opacity: 0.4; transform: scale(1.4); }
        }
      `}</style>
    </div>
  );
}
