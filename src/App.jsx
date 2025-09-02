import React, { useEffect, useMemo, useRef, useState } from "react";
import { createChart, CrosshairMode } from "lightweight-charts";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";
import { Settings, Play, Square, Zap, ShieldCheck, ChevronDown, ChevronRight, Cpu, Activity, Clock, Info, Bug, CheckCircle, XCircle, Link as LinkIcon } from "lucide-react";

const VERSION = "0.9.28";
const DEFAULT_LANG = "ru";
const DEFAULT_FEED_MODE = "SIM";
const FINNHUB_WS = (token) => `wss://ws.finnhub.io?token=${encodeURIComponent(token)}`;
const ABLY_CDN = "https://cdn.ably.com/lib/ably.min-1.js";
const DEFAULT_ABLY_KEY = "";

const TIMEFRAMES = [
  { key: "1", label: "M1", minutes: 1 },
  { key: "5", label: "M5", minutes: 5 },
  { key: "15", label: "M15", minutes: 15 },
  { key: "60", label: "H1", minutes: 60 },
  { key: "240", label: "H4", minutes: 240 },
  { key: "D", label: "D1", minutes: 1440 },
  { key: "W", label: "W1", minutes: 10080 },
  { key: "M", label: "1M", minutes: 43200 },
];

const SYMBOLS = [
  "EUR/USD","USD/JPY","GBP/USD","USD/CHF","AUD/USD","USD/CAD","NZD/USD",
  "EUR/GBP","EUR/JPY","GBP/JPY","AUD/JPY","NZD/JPY","CHF/JPY","EUR/AUD","CAD/JPY",
  "USD/TRY","USD/MXN","USD/CNH","USD/ILS",
  "XAU/USD","XAG/USD","UKBrent",
  "AAPL","MSFT","GOOGL",
].map((s) => ({ symbol: s, type: inferType(s) }));

function inferType(s){
  if (s === "UKBrent") return "COMMODITY";
  if (s.includes("/")) {
    if (s.startsWith("XAU") || s.startsWith("XAG")) return "METAL";
    return "FX";
  }
  return "EQUITY";
}

function mapToFinnhub(sym){
  if (sym.includes('/')){
    const [b,q] = sym.split('/');
    return `OANDA:${b}_${q}`;
  }
  if (sym === 'UKBrent') return 'OANDA:BCO_USD';
  return sym;
}

const STR = {
  ru: {
    brand: "Vector AI",
    search: "Поиск",
    symbols: "Инструменты",
    chart: "График",
    signals: "Сигналы",
    history: "История",
    pnl: "PNL/Equity",
    news: "Новости модели",
    risk: "Панель риска",
    reasons: "Причины сигнала",
    trust: "Доверие модели",
    settings: "Настройки",
    uptime: "Аптайм",
    version: "Версия",
    disclaimer: "Образовательный продукт. Не является инвестиционной рекомендацией.",
    connect: "Подключение",
    feedSim: "Симуляция",
    feedWs: "WebSocket",
    timeframe: "Таймфрейм",
    alerts: "Алерты",
    sound: "Звук",
    demoMode: "Демо-режим (кино)",
    show: "Показать",
    hide: "Скрыть",
    latency: "Задержка",
    riskPerTrade: "Риск на сделку",
    dayLimit: "Дневной лимит",
    weekLimit: "Недельный лимит",
    on: "Вкл",
    off: "Выкл",
    orderbook: "Стакан",
    notAvailable: "Недоступно для текущего источника",
    cta: "Stop guessing — follow the data. Join private test.",
    explain: "Объяснение",
    admin: "Админ-панель",
    start: "Сигнал",
    stop: "Стоп",
    dropStrong: "Ручной сильный сигнал",
    injectNews: "Инъекция новости",
    symbol: "Пара",
    direction: "Направление",
    buy: "Покупка",
    sell: "Продажа",
    tf: "TF",
    entry: "Цена ТВХ",
    sl: "Стоп",
    tp: "Тейк",
    conf: "Уверенность",
    reasonsShort: "EMA cross, S/R retest, Volume spike",
    diagnostics: "Диагностика",
    runTests: "Запустить тесты",
    lwcOk: "Lightweight Charts доступен",
    lwcBad: "Lightweight Charts недоступен / несовместим",
    fallbackUsed: "Используется резервный Canvas-график",
    tests: "Тесты",
    pass: "пройдено",
    fail: "провалено",
    apiToken: "API токен",
    provider: "Провайдер",
    wsStatus: "Статус WS",
    howToToken: "Где взять токен?",
    rtShare: "Общий канал (Ably)",
    rtKey: "Ably API key",
    rtChannel: "Канал",
    rtStatus: "RT статус",
    expiry: "Экспирация",
    approx: "приблизительно",
    send: "Отправить",
  },
  en: {
    brand: "Vector AI",
    search: "Search",
    symbols: "Symbols",
    chart: "Chart",
    signals: "Signals",
    history: "History",
    pnl: "PNL/Equity",
    news: "Model News",
    risk: "Risk Panel",
    reasons: "Signal Reasons",
    trust: "Model Trust",
    settings: "Settings",
    uptime: "Uptime",
    version: "Version",
    disclaimer: "Educational only. Not financial advice.",
    connect: "Connectivity",
    feedSim: "Simulation",
    feedWs: "WebSocket",
    timeframe: "Timeframe",
    alerts: "Alerts",
    sound: "Sound",
    demoMode: "Demo/Cinema Mode",
    show: "Show",
    hide: "Hide",
    latency: "Latency",
    riskPerTrade: "Risk per trade",
    dayLimit: "Daily limit",
    weekLimit: "Weekly limit",
    on: "On",
    off: "Off",
    orderbook: "Order Book",
    notAvailable: "Not available for current feed",
    cta: "Stop guessing — follow the data. Join private test.",
    explain: "Explain",
    admin: "Admin Panel",
    start: "Signal",
    stop: "Stop",
    dropStrong: "Manual Strong Signal",
    injectNews: "Inject News",
    symbol: "Symbol",
    direction: "Direction",
    buy: "Buy",
    sell: "Sell",
    tf: "TF",
    entry: "Entry",
    sl: "SL",
    tp: "TP",
    conf: "Confidence",
    reasonsShort: "EMA cross, S/R retest, Volume spike",
    diagnostics: "Diagnostics",
    runTests: "Run Tests",
    lwcOk: "Lightweight Charts available",
    lwcBad: "Lightweight Charts unavailable / incompatible",
    fallbackUsed: "Fallback Canvas chart in use",
    tests: "Tests",
    pass: "passed",
    fail: "failed",
    apiToken: "API token",
    provider: "Provider",
    wsStatus: "WS Status",
    howToToken: "Where to get token?",
    rtShare: "Shared channel (Ably)",
    rtKey: "Ably API key",
    rtChannel: "Channel",
    rtStatus: "RT status",
    expiry: "Expiry",
    approx: "approx",
    send: "Send",
  }
}

function ema(values, period){
  const k = 2 / (period + 1);
  const out = [];
  let prev;
  for (let i=0;i<values.length;i++){
    const v = values[i];
    if (i===0){ prev = v; out.push(v); }
    else { const e = v*k + prev*(1-k); out.push(e); prev = e; }
  }
  return out;
}

function atr(candles, period=14){
  const trs = new Array(candles.length).fill(0);
  for (let i=1;i<candles.length;i++){
    const p = candles[i-1], c = candles[i];
    const tr = Math.max(c.high-c.low, Math.abs(c.high-p.close), Math.abs(c.low-p.close));
    trs[i] = tr;
  }
  const out=[]; let sum=0;
  for (let i=0;i<trs.length;i++){
    sum += trs[i];
    if (i>=period) sum -= trs[i-period];
    out.push(i>=period? sum/period : 0);
  }
  return out;
}

function nowSec(){ return Math.floor(Date.now()/1000) }
function fmtTime(ts){ const d = new Date(ts*1000); return d.toLocaleString(); }
function rnd(min,max){ return Math.random()*(max-min)+min }
function chance(p){ return Math.random()<p }

function genInitialCandles(len=300, base=1.0000, volatility=0.002){
  const out=[]; let price=base;
  for (let i=0;i<len;i++){
    const open=price;
    const change=rnd(-volatility, volatility);
    const close = open * (1+change);
    const high = Math.max(open, close) * (1 + rnd(0, volatility*0.5));
    const low  = Math.min(open, close) * (1 - rnd(0, volatility*0.5));
    const volume = rnd(50, 500);
    out.push({ time: nowSec() - (len-i)*60, open, high, low, close, volume });
    price = close;
  }
  return out;
}

function nextCandle(prev, drift=0, vol=0.002){
  const open = prev.close;
  const change = rnd(-vol, vol) + drift;
  const close = open*(1+change);
  const high = Math.max(open, close)*(1 + rnd(0, vol*0.5));
  const low = Math.min(open, close)*(1 - rnd(0, vol*0.5));
  const volume = rnd(50, 500) * (chance(0.15)? 3 : 1);
  return { time: nowSec(), open, high, low, close, volume };
}

function baseFor(sym){
  if (sym.includes("JPY")) return 110 + rnd(-1,1);
  if (sym.includes("XAU")) return 1920 + rnd(-10,10);
  if (sym.includes("XAG")) return 24 + rnd(-0.3,0.3);
  if (sym.includes("UKBrent")) return 80 + rnd(-2,2);
  if (["AAPL","MSFT","GOOGL"].includes(sym)) return 200 + rnd(-10,10);
  return 1 + rnd(-0.01,0.01);
}

function lastClose(candles){ return candles[candles.length-1]?.close || 0 }
function fmtPrice(px, sym){
  if (!px && px!==0) return "-";
  if (sym.includes("JPY") || ["AAPL","MSFT","GOOGL","UKBrent"].includes(sym)) return px.toFixed(2);
  if (sym.includes("XAU") || sym.includes("XAG")) return px.toFixed(2);
  return px.toFixed(5);
}
function roundPx(px, sym){
  const f = sym.includes("JPY") || ["AAPL","MSFT","GOOGL","UKBrent"].includes(sym) ? 2 : (sym.includes("XAU")||sym.includes("XAG")?2:5);
  return parseFloat(px.toFixed(f));
}
function stepFor(sym){
  return sym.includes("JPY") || ["AAPL","MSFT","GOOGL","UKBrent"].includes(sym) ? 0.01 : (sym.includes("XAU")||sym.includes("XAG")?0.01:0.00001);
}

function scaleY(p, minP, maxP, height, pad){
  const denom = (maxP - minP);
  const safe = Math.abs(denom) < 1e-9 ? 1 : denom;
  return height - pad - ((p - minP) / safe) * (height - 2 * pad);
}

function getLwCharts(){
  const win = typeof window !== 'undefined' ? window : {};
  try { if (typeof createChart === 'function') { return { createChart, CrosshairMode }; } } catch(e) {}
  if ((win).LightweightCharts && typeof (win).LightweightCharts.createChart === 'function'){
    return (win).LightweightCharts;
  }
  return null;
}

function CandleCanvas({ candles, ema20, ema50 }){
  const canvasRef = useRef(null);

  useEffect(()=>{
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    const width = rect.width; const height = rect.height;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const bg = '#08120c';
    const grid = '#102015';
    const bull = '#27e659';
    const bear = '#e6274f';
    const ema20Color = '#7aff9a';
    const ema50Color = '#1f7a2f';

    ctx.fillStyle = bg; ctx.fillRect(0,0,width,height);
    if (!candles || candles.length === 0) return;

    const pad = 8;
    const vis = candles.slice(-200);
    const minP = Math.min(...vis.map(c=>c.low));
    const maxP = Math.max(...vis.map(c=>c.high));
    const pxY = (p) => scaleY(p, minP, maxP, height, pad);
    const colW = Math.max(2, (width - pad*2) / Math.max(1, vis.length));

    ctx.strokeStyle = grid; ctx.lineWidth = 1; ctx.globalAlpha = 0.6;
    for (let x=pad; x<width-pad; x += 80){ ctx.beginPath(); ctx.moveTo(x, pad); ctx.lineTo(x, height-pad); ctx.stroke(); }
    ctx.globalAlpha = 1;

    for (let i=0;i<vis.length;i++){
      const c = vis[i];
      const x = pad + i*colW + colW*0.5;
      ctx.strokeStyle = c.close>=c.open? bull : bear;
      ctx.beginPath(); ctx.moveTo(x, pxY(c.high)); ctx.lineTo(x, pxY(c.low)); ctx.stroke();
      const bo = Math.min(pxY(c.open), pxY(c.close));
      const bc = Math.max(pxY(c.open), pxY(c.close));
      const h = Math.max(1, bc - bo);
      ctx.fillStyle = c.close>=c.open? bull : bear;
      ctx.fillRect(x-colW*0.3, bo, colW*0.6, h);
    }

    const drawLine = (arr, color) => {
      ctx.strokeStyle = color; ctx.lineWidth = 2; ctx.beginPath();
      for (let i=0;i<vis.length;i++){
        const val = arr[arr.length - vis.length + i];
        if (val==null) continue;
        const x = pad + i*colW + colW*0.5;
        const y = pxY(val);
        if (i===0) ctx.moveTo(x,y); else ctx.lineTo(x,y);
      }
      ctx.stroke();
    };
    drawLine(ema20, ema20Color);
    drawLine(ema50, ema50Color);
  }, [candles, ema20, ema50]);

  return <div className="h-full"><canvas ref={canvasRef} className="w-full h-full block"/></div>;
}

function bucket(tsSec, tfMinutes){ return Math.floor(tsSec / (tfMinutes*60)) * (tfMinutes*60); }
function applyTradeToCandles(candles, price, tsSec, tfMinutes){
  const b = bucket(tsSec, tfMinutes);
  if (candles.length === 0){
    return [{ time: b, open: price, high: price, low: price, close: price, volume: 1 }];
  }
  const last = candles[candles.length-1];
  const lastB = bucket(last.time, tfMinutes);
  if (b === lastB){
    const upd = { ...last, high: Math.max(last.high, price), low: Math.min(last.low, price), close: price, volume: (last.volume||0)+1 };
    return [...candles.slice(0,-1), upd];
  }
  if (b > lastB){
    const next = { time: b, open: last.close, high: price, low: price, close: price, volume: 1 };
    return [...candles.slice(-299), next];
  }
  return candles;
}

function loadScriptOnce(src){
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[data-src="${src}"]`)) return resolve(undefined);
    const s = document.createElement('script');
    s.src = src; s.async = true; s.setAttribute('data-src', src);
    s.onload = () => resolve(undefined);
    s.onerror = (e) => reject(e);
    document.head.appendChild(s);
  });
}
function getClientId(){
  try{
    const k = 'vector_ai_client_id';
    let v = localStorage.getItem(k);
    if (!v){ v = Math.random().toString(36).slice(2); localStorage.setItem(k, v); }
    return v;
  }catch(e){ return Math.random().toString(36).slice(2); }
}

function findTfByKey(key){ return TIMEFRAMES.find(t=>t.key===key) || TIMEFRAMES[0]; }
function formatExpiry(min, approx){ if(!min && min!==0) return '-'; return `${approx? '≈':''}${min}m`; }

export default function App(){
  const [lang, setLang] = useState(DEFAULT_LANG);
  const T = STR[lang];

  const [query, setQuery] = useState("");
  const filtered = useMemo(() => SYMBOLS.filter(s => s.symbol.toLowerCase().includes(query.toLowerCase())), [query]);

  const [selected, setSelected] = useState(SYMBOLS[0]);
  const [tf, setTf] = useState(TIMEFRAMES[0]);

  const [feedMode, setFeedMode] = useState(DEFAULT_FEED_MODE);
  const [wsToken, setWsToken] = useState(()=> (typeof localStorage!=='undefined' && localStorage.getItem('finnhubToken')) || "");
  useEffect(()=>{ try{ localStorage.setItem('finnhubToken', wsToken || ""); }catch(e){} }, [wsToken]);
  const [wsStatus, setWsStatus] = useState('idle');
  const [latencyMs] = useState(250);
  const [soundOn, setSoundOn] = useState(true);
  const [demoMode, setDemoMode] = useState(true);
  const [showSignals, setShowSignals] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [showPNL, setShowPNL] = useState(false);
  const [showNews, setShowNews] = useState(false);
  const [showExplain, setShowExplain] = useState(true);
  const [showOrderBook, setShowOrderBook] = useState(true);
  const [ctaOverlay, setCtaOverlay] = useState(false);
  const [showSettings, setShowSettings] = useState(true);

  const [riskPerTrade, setRiskPerTrade] = useState(1.0);
  const [dayLimit, setDayLimit] = useState(5.0);
  const [weekLimit, setWeekLimit] = useState(12.0);

  const [rtOn, setRtOn] = useState(()=> (localStorage.getItem('rtOn') === '1'));
  const [rtKey, setRtKey] = useState(()=> localStorage.getItem('ablyKey') || DEFAULT_ABLY_KEY);
  const [rtChannelName, setRtChannelName] = useState(()=> localStorage.getItem('ablyChannel') || 'vector-ai');
  const [rtStatus, setRtStatus] = useState('off');
  const ablyRef = useRef(null);
  const ablyChanRef = useRef(null);
  const clientId = useRef(getClientId());

  const uptimeStart = useRef(Date.now());
  const [nowTs, setNowTs] = useState(Date.now());

  const containerRef = useRef(null);
  const chartRef = useRef(null);
  const candleSeriesRef = useRef(null);
  const ema20SeriesRef = useRef(null);
  const ema50SeriesRef = useRef(null);
  const volSeriesRef = useRef(null);

  const [useFallbackChart, setUseFallbackChart] = useState(false);
  const [diagnostics, setDiagnostics] = useState({ lwcAvailable: false, usingFallback: false, tests: [] });

  const [candles, setCandles] = useState(() => genInitialCandles(300, baseFor(selected.symbol), 0.0025));
  const closes = useMemo(()=> candles.map(c=>c.close), [candles]);
  const ema20Data = useMemo(()=> ema(closes, 20), [closes]);
  const ema50Data = useMemo(()=> ema(closes, 50), [closes]);
  const atrArr = useMemo(()=> atr(candles, 14), [candles]);

  const [signals, setSignals] = useState([]);
  const [history, setHistory] = useState([]);
  const [equity, setEquity] = useState(() => genEquity());
  const [trust, setTrust] = useState(64);
  const [news, setNews] = useState([]);

  const [adminOpen, setAdminOpen] = useState(false);
  const logoClicks = useRef(0);
  const logoTimer = useRef(null);

  const [aSym, setASym] = useState(selected.symbol);
  const [aTfKey, setATfKey] = useState(tf.key);
  const [aDir, setADir] = useState('BUY');
  const [aExpiry, setAExpiry] = useState(5);
  const [aApprox, setAApprox] = useState(true);
  const [aEntry, setAEntry] = useState(() => roundPx(lastClose(candles), selected.symbol));
  const [aStop, setAStop] = useState(() => {
    const last = candles[candles.length-1]||{}; const atrv = atrArr[atrArr.length-1]|| (last.close? last.close*0.01:0.01);
    const sl = (last.close||1) - atrv*0.8; return roundPx(sl, selected.symbol);
  });

  useEffect(() => { setASym(selected.symbol); setATfKey(tf.key); }, [selected.symbol, tf.key]);
  useEffect(() => {
    const last = candles[candles.length-1]; if (!last) return;
    setAEntry(roundPx(last.close, selected.symbol));
    const atrv = atrArr[atrArr.length-1] || (Math.abs(last.close-last.open) || last.close*0.01);
    const sl = last.close - atrv*0.8; setAStop(roundPx(sl, selected.symbol));
  }, [candles, selected.symbol]);

  useEffect(() => {
    const id = setInterval(()=> setNowTs(Date.now()), 1000);
    return ()=> clearInterval(id);
  },[]);

  useEffect(() => {
    if (!containerRef.current) return;
    if (useFallbackChart) return;

    const LWC = getLwCharts();
    const lwcAvailable = !!(LWC && typeof LWC.createChart === 'function');
    setDiagnostics(d => ({ ...d, lwcAvailable }));

    if (!lwcAvailable) {
      setUseFallbackChart(true);
      setDiagnostics(d => ({ ...d, usingFallback: true }));
      return;
    }

    if (!chartRef.current) {
      const chart = LWC.createChart(containerRef.current, {
        layout: { background: { color: "#0b0f0c" }, textColor: "#c3f9bf" },
        grid: { vertLines: { color: "#102015" }, horzLines: { color: "#102015" } },
        crosshair: { mode: (LWC.CrosshairMode || CrosshairMode || {}).Normal ?? 0 },
        timeScale: { rightOffset: 5, barSpacing: 8, fixLeftEdge: true, lockVisibleTimeRangeOnResize: false },
        rightPriceScale: { borderVisible: false },
        localization: { locale: lang === 'ru' ? 'ru-RU':'en-US' },
      });

      if (!chart || typeof chart.addCandlestickSeries !== 'function') {
        try { if (chart && typeof chart.remove === 'function') chart.remove(); } catch(e){}
        chartRef.current = null;
        setUseFallbackChart(true);
        setDiagnostics(d => ({ ...d, usingFallback: true }));
        return;
      }

      chartRef.current = chart;
      candleSeriesRef.current = chart.addCandlestickSeries({ upColor: "#27e659", downColor: "#e6274f", borderUpColor: "#27e659", borderDownColor: "#e6274f", wickUpColor: "#27e659", wickDownColor: "#e6274f" });
      ema20SeriesRef.current = chart.addLineSeries({ color: "#7aff9a", lineWidth: 2 });
      ema50SeriesRef.current = chart.addLineSeries({ color: "#1f7a2f", lineWidth: 2 });
      volSeriesRef.current = chart.addHistogramSeries({ color: "#1a3f2a", priceFormat: { type: 'volume' }, priceScaleId: '', scaleMargins: { top: 0.8, bottom: 0 } });
    }

    if (candleSeriesRef.current) {
      candleSeriesRef.current.setData(candles.map(c => ({ time: c.time, open: c.open, high: c.high, low: c.low, close: c.close })));
    }
    if (ema20SeriesRef.current) {
      ema20SeriesRef.current.setData(candles.map((c,i)=> ({ time: c.time, value: ema20Data[i] })));
    }
    if (ema50SeriesRef.current) {
      ema50SeriesRef.current.setData(candles.map((c,i)=> ({ time: c.time, value: ema50Data[i] })));
    }
    if (volSeriesRef.current) {
      volSeriesRef.current.setData(candles.map(c=> ({ time: c.time, value: c.volume })));
    }
  }, [candles, ema20Data, ema50Data, lang, useFallbackChart]);

  useEffect(()=>{
    setCandles(genInitialCandles(300, baseFor(selected.symbol), 0.0025));
    setSignals([]);
  },[selected, tf]);

  useEffect(()=>{
    if (feedMode !== "SIM") return;
    const id = setInterval(()=>{
      setCandles(prev => {
        const last = prev[prev.length-1];
        const nc = nextCandle(last, 0, 0.0025);
        return [...prev.slice(-299), nc];
      });
      setTrust(t => Math.max(10, Math.min(95, t + (chance(0.5)? 1 : -1))));
    }, 1000);
    return ()=> clearInterval(id);
  },[feedMode, selected.symbol, tf]);

  useEffect(()=>{
    if (feedMode !== 'WS') return;
    const token = (wsToken || '').trim();
    if (!token){ setWsStatus('no-token'); return; }

    const finSym = mapToFinnhub(selected.symbol);
    let ws; let alive = true; let reconnectTimer = null;

    const connect = () => {
      setWsStatus('connecting');
      try{
        ws = new WebSocket(FINNHUB_WS(token));
      }catch(e){ setWsStatus('error'); return; }

      ws.onopen = () => {
        if (!alive) return; setWsStatus('connected');
        try{ ws.send(JSON.stringify({ type:'subscribe', symbol: finSym })); }catch(e){}
      };
      ws.onerror = () => { if (!alive) return; setWsStatus('error'); };
      ws.onclose = (ev) => {
        if (!alive) return; setWsStatus('error');
        reconnectTimer = setTimeout(()=> connect(), 2000);
      };
      ws.onmessage = (ev) => {
        try{
          const msg = JSON.parse(ev.data);
          if (msg.type === 'error') { setWsStatus('auth-error'); return; }
          if (msg.type === 'trade' && Array.isArray(msg.data)){
            for (const t of msg.data){
              if (t.s !== finSym) continue;
              const ts = Math.floor((t.t || Date.now())/1000);
              const price = t.p ?? t.price;
              if (!price) continue;
              setCandles(prev => applyTradeToCandles(prev, price, ts, tf.minutes));
            }
          }
        }catch(e){}
      };
    };

    connect();

    return () => {
      alive = false;
      if (reconnectTimer) clearTimeout(reconnectTimer);
      try{ ws && ws.close(); }catch(e){}
    };
  }, [feedMode, wsToken, selected.symbol, tf.minutes]);

  useEffect(()=>{
    try{ localStorage.setItem('ablyKey', rtKey || ""); localStorage.setItem('ablyChannel', rtChannelName || ''); localStorage.setItem('rtOn', rtOn? '1':'0'); }catch(e){}
  }, [rtKey, rtChannelName, rtOn]);

  useEffect(()=>{
    const teardown = () => {
      setRtStatus('off');
      try{ ablyChanRef.current && ablyChanRef.current.unsubscribe(); }catch(e){}
      try{ ablyRef.current && ablyRef.current.close(); }catch(e){}
      ablyChanRef.current = null; ablyRef.current = null;
    };

    if (!rtOn || !rtKey){ teardown(); return; }

    let cancelled = false;
    setRtStatus('connecting');

    loadScriptOnce(ABLY_CDN)
      .then(()=>{
        if (cancelled) return;
        const Ably = (window).Ably;
        if (!Ably){ setRtStatus('error'); return; }
        const ably = new Ably.Realtime({
          key: rtKey,
          clientId: clientId.current,
          transports: ['web_socket'],
          realtimeHost: 'realtime.ably.io',
          restHost: 'rest.ably.io',
          fallbackHostsUseDefault: false,
        });
        ablyRef.current = ably;
        ably.connection.on('failed', ()=> setRtStatus('error'));
        ably.connection.on('disconnected', ()=> setRtStatus('error'));
        ably.connection.on('connected', ()=> setRtStatus('on'));
        const ch = ably.channels.get(rtChannelName || 'vector-ai');
        ablyChanRef.current = ch;
        ch.subscribe('signal', (msg)=>{
          const data = msg.data || {}; if (data.sourceId === clientId.current) return;
          if (data && data.symbol && data.entry!=null && data.direction){
            const reasons = data.reasons || (lang==='ru'? STR.ru.reasonsShort : STR.en.reasonsShort);
            const aiNote = 'AI-weighting: latent factors aligned';
            const norm = { ...data, reasons, aiNote };
            setSignals(prev => [norm, ...prev].slice(0,200));
          }
        });
        ch.subscribe('news', (msg)=>{
          const data = msg.data || {}; if (data.sourceId === clientId.current) return;
          if (data && data.text){ setNews(n=> [fmtTime(nowSec())+": "+data.text, ...n]); }
        });
      })
      .catch(()=> setRtStatus('error'));

    return ()=>{ cancelled = true; teardown(); };
  }, [rtOn, rtKey, rtChannelName, lang]);

  function publishRt(type, payload){
    try{
      if (rtStatus !== 'on' || !ablyChanRef.current) return;
      const data = { ...payload, sourceId: clientId.current };
      ablyChanRef.current.publish(type, data);
    }catch(e){}
  }

  function emitFormSignal(){
    const tfObj = findTfByKey(aTfKey);
    const entry = roundPx(Number(aEntry), aSym);
    const sl = roundPx(Number(aStop), aSym);
    if (!entry || !sl || !aSym || !aDir) return;
    const last = candles[candles.length-1]||{}; const atrv = atrArr[atrArr.length-1] || (last.close? last.close*0.01: 0.01);
    const tp = aDir==='BUY'? entry + atrv*1.2 : entry - atrv*1.2;
    const item = {
      time: nowSec(), symbol: aSym, direction: aDir, tf: tfObj.label,
      entry, sl, tp: roundPx(tp, aSym), confidence: Math.floor(70 + Math.random()*15),
      expiryMinutes: Number(aExpiry)||0, expApprox: !!aApprox,
      reasons: lang==='ru'? STR.ru.reasonsShort : STR.en.reasonsShort,
      aiNote: 'AI-weighting: latent factors aligned',
    };
    setSignals(prev=> [item, ...prev].slice(0,200));
    publishRt('signal', item);
    if (soundOn) beep();
  }

  function beep(){
    try{
      const ctx = new (window.AudioContext||window.webkitAudioContext)();
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = "triangle"; o.frequency.value = 880;
      o.connect(g); g.connect(ctx.destination);
      g.gain.value = 0.02; o.start(); setTimeout(()=>{ o.stop(); ctx.close(); }, 150);
    }catch(e){}
  }

  function onLogoClick(){
    logoClicks.current += 1;
    if (!logoTimer.current){
      logoTimer.current = setTimeout(()=>{
        if (logoClicks.current >= 3) setAdminOpen(o=>!o);
        logoClicks.current = 0; logoTimer.current = null;
      }, 600);
    }
  }

  function uptimeStr(){
    const ms = nowTs - uptimeStart.current; const s = Math.floor(ms/1000);
    const h = Math.floor(s/3600), m = Math.floor((s%3600)/60), ss = s%60;
    return `${h}h ${m}m ${ss}s`;
  }

  function genEquity(){
    const arr=[]; let v=100;
    for (let i=0;i<60;i++){ v += rnd(-2, 4); arr.push({ t:i, v: Math.max(80, v) }); }
    return arr;
  }

  useEffect(()=>{
    if (!ctaOverlay) return;
    let idle=0; const id = setInterval(()=>{ idle++; if (idle>120){ } }, 1000);
    const onAny=()=>{ idle=0 };
    window.addEventListener('mousemove', onAny); window.addEventListener('keydown', onAny);
    return ()=>{ clearInterval(id); window.removeEventListener('mousemove', onAny); window.removeEventListener('keydown', onAny); };
  },[ctaOverlay]);

  function runSelfTests(){
    const tests = [];
    const push = (name, ok) => tests.push({ name, ok });

    const sample = [1,2,3,4,5];
    const e = ema(sample, 3);
    push('EMA length == input length', e.length === sample.length);
    push('EMA first equals first input', e[0] === sample[0]);
    push('EMA increasing on increasing sequence', e[4] > e[3] && e[3] > e[2]);
    const constArr = [5,5,5,5,5];
    const eConst = ema(constArr, 3);
    push('EMA constant stays constant', eConst.every(v=> Math.abs(v-5) < 1e-9));

    const cnd = [
      {open:1,high:2,low:0.5,close:1.5},
      {open:1.5,high:2.2,low:1.2,close:2},
      {open:2,high:2.5,low:1.8,close:2.1},
    ];
    const a = atr(cnd, 2);
    push('ATR first is 0', a[0] === 0);
    push('ATR non-negative', a.every(x=> x>=0));

    const eps = 1e-6; const H=100, P=10; const minP=0, maxP=10;
    const top = scaleY(maxP, minP, maxP, H, P);
    const bottom = scaleY(minP, minP, maxP, H, P);
    push('scaleY(maxP) ≈ pad', Math.abs(top - P) < eps);
    push('scaleY(minP) ≈ height-pad', Math.abs(bottom - (H - P)) < eps);
    const zr = scaleY(5, 5, 5, H, P);
    push('scaleY zero-range does not NaN', Number.isFinite(zr));
    const yHigh = scaleY(9, 0, 10, H, P), yLow = scaleY(1, 0, 10, H, P);
    push('scaleY monotonic decreasing (higher price → smaller y)', yHigh < yLow);

    const t0 = 1700000000;
    let arr = [];
    arr = applyTradeToCandles(arr, 1.10, t0, 1);
    arr = applyTradeToCandles(arr, 1.11, t0+10, 1);
    const sameBucket = arr[arr.length-1];
    push('Aggregation same bucket updates H/L/C', sameBucket.high>=1.11 && sameBucket.low<=1.10 && sameBucket.close===1.11);
    const nextMin = t0 + 65;
    arr = applyTradeToCandles(arr, 1.09, nextMin, 1);
    push('Aggregation new bucket created', arr.length===2 && arr[1].time===bucket(nextMin,1));

    push('CandleCanvas exists', typeof CandleCanvas === 'function');

    push('mapToFinnhub EUR/USD', mapToFinnhub('EUR/USD') === 'OANDA:EUR_USD');
    push('mapToFinnhub AAPL', mapToFinnhub('AAPL') === 'AAPL');
    push('mapToFinnhub XAU/USD', mapToFinnhub('XAU/USD') === 'OANDA:XAU_USD');
    push('mapToFinnhub UKBrent', mapToFinnhub('UKBrent') === 'OANDA:BCO_USD');

    const t1 = 2000000000; let arr2 = [];
    arr2 = applyTradeToCandles(arr2, 1.0, t1, 1);
    const firstBucket = arr2[0].time;
    arr2 = applyTradeToCandles(arr2, 1.0, t1+61, 1);
    push('Buckets are non-decreasing', arr2[1].time >= firstBucket);

    let arr3 = [];
    arr3 = applyTradeToCandles(arr3, 1.00, 1000, 1);
    const afterOld = applyTradeToCandles(arr3, 1.01, 900, 1);
    push('Old tick ignored', afterOld.length===1 && afterOld[0].close===1.00);

    push('fmtPrice JPY has 2dp', fmtPrice(123.4567, 'USD/JPY') === '123.46');
    push('fmtPrice FX has 5dp', fmtPrice(1.234567, 'EUR/USD') === '1.23457');

    const init = genInitialCandles(50, 1.0, 0.001);
    push('genInitialCandles length', init.length === 50);

    push('Manual reasons default (RU has no word "Ручн")', !/Ручн/i.test(STR.ru.reasonsShort));

    push('formatExpiry ≈5m', formatExpiry(5,true) === '≈5m');
    push('formatExpiry 0m', formatExpiry(0,false) === '0m');

    setDiagnostics(d => ({ ...d, tests }));
  }

  return (
    <div className="min-h-screen w-full bg-[#070b09] text-[#c9ffcb]">
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#12331a] sticky top-0 z-20 bg-[#070b09]/90 backdrop-blur">
        <div className="flex items-center gap-3 select-none cursor-pointer" onClick={onLogoClick}>
          <div className="relative">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#16a34a] to-[#22c55e] animate-pulse shadow-[0_0_30px_rgba(34,197,94,.4)]"></div>
            <Cpu className="w-4 h-4 absolute left-2 top-2 opacity-90"/>
          </div>
          <div className="text-xl font-bold tracking-wide">{T.brand}<span className="ml-2 text-[#7aff9a]">AI</span></div>
          <div className="ml-3 text-xs text-[#7aff9a]/80 px-2 py-0.5 rounded-full border border-[#1f7a2f]">Private Demo</div>
          {adminOpen && (
            <div className="ml-3 text-xs text-[#fffb] px-2 py-0.5 rounded-full border border-[#7a1f2f]">{T.admin}</div>
          )}
        </div>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-3 text-xs">
            <Activity className="w-4 h-4"/>
            <span>{T.uptime}:</span>
            <span className="text-[#7aff9a]">{uptimeStr()}</span>
            <span className="ml-3">{T.version}:</span>
            <span className="text-[#7aff9a]">{VERSION}</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={()=> setLang(l=> l==='ru'?'en':'ru')} className="text-xs px-2 py-1 border border-[#1f7a2f] rounded hover:bg-[#0e1a12]">{lang==='ru'? 'RU/EN' : 'EN/RU'}</button>
            <button onClick={()=> setShowExplain(v=>!v)} className="text-xs px-2 py-1 border border-[#1f7a2f] rounded hover:bg-[#0e1a12]">{T.explain}: {showExplain? T.on : T.off}</button>
            <button onClick={()=> setShowOrderBook(v=>!v)} className="text-xs px-2 py-1 border border-[#1f7a2f] rounded hover:bg-[#0e1a12]">{T.orderbook}</button>
            <button onClick={()=> setShowSignals(v=>!v)} className="text-xs px-2 py-1 border border-[#1f7a2f] rounded hover:bg-[#0e1a12]">{T.signals}: {showSignals? T.hide : T.show}</button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-12 gap-3 p-3">
        <div className="col-span-12 md:col-span-3 xl:col-span-2 border border-[#12331a] rounded-2xl p-3 bg-[#08120c]">
          <div className="flex items-center gap-2 text-sm mb-2">
            <input value={query} onChange={(e)=> setQuery(e.target.value)} placeholder={T.search+"..."} className="w-full bg-transparent border border-[#1f7a2f] rounded px-2 py-1 outline-none placeholder:text-[#7aff9a]/50"/>
          </div>
          <div className="text-xs uppercase tracking-wider text-[#7aff9a]/70 mb-2">{T.symbols}</div>
          <div className="max-h-[70vh] overflow-auto pr-1">
            {filtered.map((s)=> (
              <button key={s.symbol} onClick={()=> setSelected(s)} className={`w-full flex items-center justify-between px-2 py-2 rounded-lg text-left mb-1 hover:bg-[#0c1f14] border ${selected.symbol===s.symbol? 'border-[#27e659] bg-[#0c1f14]' : 'border-transparent'}`}>
                <div className="flex flex-col">
                  <div className="text-sm font-medium">{s.symbol}</div>
                  <div className="text-[10px] text-[#7aff9a]/60">{s.type}</div>
                </div>
                <div className="text-right">
                  <div className="text-xs text-[#7aff9a]">{fmtPrice(lastClose(candles), s.symbol)}</div>
                  <div className="text-[10px] text-[#7aff9a]/60">{T.latency}: ~{latencyMs}ms</div>
                </div>
              </button>
            ))}
          </div>
          <div className="mt-3 border-t border-[#12331a] pt-3 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2"><Settings className="w-3 h-3"/> {T.settings}</div>
              <span className="text-[#7aff9a]/80">{T.connect}:</span>
            </div>
            <div className="flex items-center gap-2">
              <button onClick={()=> setFeedMode('SIM')} className={`px-2 py-1 rounded border ${feedMode==='SIM'?'border-[#27e659]':'border-[#1f7a2f]'} hover:bg-[#0e1a12]`}>{T.feedSim}</button>
              <button onClick={()=> setFeedMode('WS')} className={`px-2 py-1 rounded border ${feedMode==='WS'?'border-[#27e659]':'border-[#1f7a2f]'} hover:bg-[#0e1a12]`}>{T.feedWs}</button>
              <span className="ml-auto text-[10px] opacity-80">{T.wsStatus}: {wsStatus}</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="opacity-80">{T.apiToken}</span>
              <input type="password" value={wsToken} onChange={(e)=> setWsToken(e.target.value)} placeholder="finnhub token" className="flex-1 bg-transparent border border-[#1f7a2f] rounded px-2 py-1 outline-none"/>
            </div>
            <div className="flex itemsателей gap-2 text-[11px] opacity-70">
              <LinkIcon className="w-3 h-3"/>
              <span>{T.howToToken}: finnhub.io → Sign up → API Key → paste here. Если пусто — идёт симуляция.</span>
            </div>

            <div className="mt-3 border-t border-[#12331a] pt-3 space-y-2">
              <div className="flex items-center justify-between">
                <span>{T.rtShare}</span>
                <Toggle on={rtOn} setOn={setRtOn}/>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-80">{T.rtKey}</span>
                <input type="password" value={rtKey} onChange={(e)=> setRtKey(e.target.value)} placeholder="ably api key" className="flex-1 bg-transparent border border-[#1f7a2f] rounded px-2 py-1 outline-none"/>
              </div>
              <div className="flex items-center gap-2">
                <span className="opacity-80">{T.rtChannel}</span>
                <input value={rtChannelName} onChange={(e)=> setRtChannelName(e.target.value)} placeholder="vector-ai" className="flex-1 bg-transparent border border-[#1f7a2f] rounded px-2 py-1 outline-none"/>
              </div>
              <div className="text-[10px] opacity-70">{T.rtStatus}: {rtOn? rtStatus : 'off'}</div>
            </div>

            <div className="mt-1 flex items-center gap-2 flex-wrap">
              {TIMEFRAMES.map((x)=> (
                <button key={x.key} onClick={()=> setTf(x)} className={`text-xs px-2 py-1 rounded border ${tf.key===x.key? 'border-[#27e659]':'border-[#1f7a2f]'} hover:bg-[#0e1a12]`}>{x.label}</button>
              ))}
            </div>
          </div>
        </div>

        <!-- TRUNCATED: Due to message size limits, content continues in file -->
      </div>
    </div>
  );
}

function LabeledInput({label, value, setValue}){
  return (
    <label className="flex items-center justify-between gap-2 text-xs">
      <span className="text-[#7aff9a]/80">{label}</span>
      <input type="number" value={value} onChange={(e)=> setValue(parseFloat(e.target.value||0))} className="w-20 bg-transparent border border-[#1f7a2f] rounded px-2 py-1 text-right outline-none"/>
    </label>
  )
}

/* ... Rest of helper components identical to the user's original (Toggle, TrustBar, Collapsible, SignalList, HistoryList, DepthWidget) ... */
