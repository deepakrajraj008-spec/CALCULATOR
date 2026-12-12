import { useEffect, useRef, useState } from "react";
import "./style.css";

const KEYS = ["AC", "⌫", "%", "÷", "7", "8", "9", "×", "4", "5", "6", "−", "1", "2", "3", "+", "±", "0", ".", "="];
const START = { cur: "0", prev: null, op: null, waiting: false, replace: false, history: "" };
const KEYBOARD = { Enter: "=", Backspace: "⌫", Escape: "AC", "*": "×", "/": "÷", "-": "−" };

const format = (n) => (Number.isFinite(n) ? String(Number(n.toPrecision(12))) : "Error");
const calculate = (a, b, op) =>
  op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b;

function press(s, k) {
  if (k === "AC") return START;
  if (s.cur === "Error") s = START;

  if (/^[0-9.]$/.test(k)) {
    let cur;
    if (s.waiting || s.replace) cur = k === "." ? "0." : k;
    else if (k === "." && s.cur.includes(".")) return s;
    else if (s.cur.replace(/\D/g, "").length >= 12) return s;
    else cur = s.cur === "0" && k !== "." ? k : s.cur + k;
    return { ...s, cur, waiting: false, replace: false };
  }
  if (k === "=") {
    if (!s.op) return { ...s, replace: true };
    const b = s.waiting ? s.prev : Number(s.cur);
    return {
      ...START, replace: true,
      cur: format(calculate(s.prev, b, s.op)),
      history: `${format(s.prev)} ${s.op} ${format(b)} =`,
    };
  }
  if ("+−×÷".includes(k)) {
    let value = Number(s.cur);
    if (s.op) value = s.waiting ? s.prev : calculate(s.prev, value, s.op);
    const cur = format(value);
    if (cur === "Error") return { ...START, cur };
    return { cur, prev: Number(cur), op: k, waiting: true, replace: false, history: `${cur} ${k}` };
  }
  if (s.waiting) return s;
  if (k === "%") {
    const n = Number(s.cur);
    const value = s.op === "+" || s.op === "−" ? (s.prev * n) / 100 : n / 100;
    return { ...s, cur: format(value), replace: true };
  }
  if (k === "±") {
    if (s.cur === "0") return s;
    return { ...s, cur: s.cur.startsWith("-") ? s.cur.slice(1) : "-" + s.cur };
  }
  if (s.replace) return s; // backspace does not edit a result
  const cur = s.cur.slice(0, -1);
  return { ...s, cur: cur === "" || cur === "-" ? "0" : cur };
}

const keyClass = (k) =>
  k === "=" ? "eq" : "+−×÷".includes(k) ? "op" : ["AC", "⌫", "%"].includes(k) ? "fn" : "";

const SYMBOLS = Array.from({ length: 24 }, (_, i) => ({
  text: "+−×÷=%π√"[i % 8],
  style: {
    left: `${Math.random() * 100}%`,
    fontSize: `${18 + Math.random() * 30}px`,
    animationDuration: `${8 + Math.random() * 10}s`,
    animationDelay: `-${Math.random() * 15}s`,
  },
}));

const tilt = (e, el) => {
  const x = e.clientX / window.innerWidth - 0.5;
  const y = e.clientY / window.innerHeight - 0.5;
  el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg)`;
};

export default function App() {
  const [state, setState] = useState(START);
  const [active, setActive] = useState("");
  const calcRef = useRef(null);

  const input = (k) => setState((s) => press(s, k));

  useEffect(() => {
    let timer;
    const onKey = (e) => {
      const k = KEYBOARD[e.key] || e.key;
      if (!KEYS.includes(k) || e.ctrlKey || e.metaKey) return;
      e.preventDefault();
      input(k);
      setActive(k);
      clearTimeout(timer);
      timer = setTimeout(() => setActive(""), 120);
    };
    const onMove = (e) => {
      if (e.pointerType === "mouse") tilt(e, calcRef.current);
    };
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointermove", onMove);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <>
      <div className="sky">
        {SYMBOLS.map((s, i) => (
          <span key={i} className="symbol" style={s.style}>{s.text}</span>
        ))}
      </div>
      <main className="calc" ref={calcRef}>
        <header><b>SOLARIX</b><span className="solar" /></header>
        <div className="lcd">
          <div className="history">{state.history}</div>
          <output key={state.cur} className="pop">{state.cur}</output>
        </div>
        <div className="keys">
          {KEYS.map((k) => (
            <button key={k} className={`${keyClass(k)} ${active === k ? "pressed" : ""}`} onClick={() => input(k)}>
              {k}
            </button>
          ))}
        </div>
      </main>
    </>
  );
}