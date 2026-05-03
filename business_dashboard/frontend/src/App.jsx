import React, { useState, useEffect } from 'react';
import {
  LayoutDashboard,
  Truck,
  Sprout,
  Settings,
  Activity,
  AlertCircle,
  FileText,
  Thermometer,
  Droplets,
  Sun,
  ShieldCheck
} from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import L from 'leaflet';

// Fix for default marker icons in Leaflet
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const API_BASE = "http://localhost:8000";

function App() {
  const [activeTab, setActiveTab] = useState('fleet');
  const [vehicles, setVehicles] = useState([]);
  const [plants, setPlants] = useState([]);
  const [logs, setLogs] = useState([]);
  const [setpoints, setSetpoints] = useState([]);
  const [aiReport, setAiReport] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [vRes, pRes, lRes, sRes] = await Promise.all([
          fetch(`${API_BASE}/vehicles`),
          fetch(`${API_BASE}/plants`),
          fetch(`${API_BASE}/logs`),
          fetch(`${API_BASE}/setpoints`)
        ]);
        setVehicles(await vRes.json());
        setPlants(await pRes.json());
        setLogs(await lRes.json());
        setSetpoints(await sRes.json());
      } catch (err) {
        console.error("Fetch error:", err);
      }
    };

    fetchData();
    const interval = setInterval(fetchData, 3000);
    return () => clearInterval(interval);
  }, []);

  const generateReport = async () => {
    setLoadingAi(true);
    try {
      const res = await fetch(`${API_BASE}/ai/report`, { method: 'POST' });
      const data = await res.json();
      setAiReport(data.report);
    } catch (err) {
      setAiReport("Błąd generowania raportu.");
    }
    setLoadingAi(false);
  };

  const updateSetpoint = async (id, val) => {
    try {
      await fetch(`${API_BASE}/setpoints/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: parseFloat(val) })
      });
    } catch (err) {
      console.error("Update setpoint error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-slate-800 border-b border-slate-700 p-4 flex justify-between items-center shadow-lg">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <LayoutDashboard size={24} className="text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight">System Monitoringu Biznesowego - Toruń</h1>
        </div>
        <div className="flex items-center gap-4 text-sm">
          <div className="flex items-center gap-2 px-3 py-1 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full">
            <Activity size={14} />
            <span>System Online</span>
          </div>
          <span className="text-slate-400">{new Date().toLocaleTimeString()}</span>
        </div>
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <nav className="w-64 bg-slate-800 border-r border-slate-700 flex flex-col p-4 gap-2">
          <button
            onClick={() => setActiveTab('fleet')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'fleet' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-700 text-slate-400'}`}
          >
            <Truck size={20} />
            <span className="font-medium">Flota</span>
          </button>
          <button
            onClick={() => setActiveTab('flora')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'flora' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-700 text-slate-400'}`}
          >
            <Sprout size={20} />
            <span className="font-medium">Flora</span>
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`flex items-center gap-3 p-3 rounded-xl transition-all ${activeTab === 'settings' ? 'bg-blue-600 text-white shadow-lg' : 'hover:bg-slate-700 text-slate-400'}`}
          >
            <Settings size={20} />
            <span className="font-medium">Ustawienia IoT</span>
          </button>

          <div className="mt-auto pt-4 border-t border-slate-700">
            <button
              onClick={generateReport}
              disabled={loadingAi}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-blue-600 p-3 rounded-xl font-bold hover:from-purple-500 hover:to-blue-500 transition-all shadow-lg disabled:opacity-50"
            >
              <FileText size={18} />
              {loadingAi ? 'Generowanie...' : 'Raport Gemini'}
            </button>
          </div>
        </nav>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-6 bg-slate-900">
          {aiReport && (
            <div className="mb-6 p-4 bg-purple-900/20 border border-purple-500/30 rounded-xl relative animate-in fade-in slide-in-from-top-4 duration-500">
              <div className="flex justify-between items-start mb-2">
                <h3 className="font-bold text-purple-400 flex items-center gap-2">
                  <ShieldCheck size={18} /> Inteligentna Analiza Gemini
                </h3>
                <button onClick={() => setAiReport('')} className="text-slate-500 hover:text-white">✕</button>
              </div>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{aiReport}</p>
            </div>
          )}

          {activeTab === 'fleet' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
              <div className="lg:col-span-2 flex flex-col gap-6">
                <div className="bg-slate-800 rounded-2xl border border-slate-700 overflow-hidden shadow-xl h-[500px] relative">
                  <MapContainer center={[53.0138, 18.5984]} zoom={13} style={{ height: '100%', width: '100%' }}>
                    <TileLayer
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                      attribution='&copy; OpenStreetMap'
                    />
                    {vehicles.map(v => (
                      <Marker key={v.id} position={[v.lat, v.lng]}>
                        <Popup>
                          <div className="text-slate-900 font-sans p-1">
                            <strong className="block text-lg">{v.name}</strong>
                            <span className="text-sm text-slate-600">{v.type === 'train' ? '🚆 Pociąg' : '🚚 Samochód'}</span>
                            <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
                              <div className="bg-slate-100 p-1 rounded">Prędkość: {Math.round(v.speed)} km/h</div>
                              <div className="bg-slate-100 p-1 rounded">Paliwo: {Math.round(v.fuel)}%</div>
                            </div>
                          </div>
                        </Popup>
                      </Marker>
                    ))}
                  </MapContainer>
                </div>

                <div className="bg-slate-800 p-5 rounded-2xl border border-slate-700 shadow-xl">
                  <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                    <Activity size={20} className="text-blue-400" /> Wydajność Logistyczna
                  </h3>
                  <div className="h-48 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={vehicles}>
                        <defs>
                          <linearGradient id="colorSpeed" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                        <XAxis dataKey="name" stroke="#94a3b8" fontSize={10} />
                        <YAxis stroke="#94a3b8" fontSize={10} />
                        <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px'}} />
                        <Area type="monotone" dataKey="speed" stroke="#3b82f6" fillOpacity={1} fill="url(#colorSpeed)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-slate-800 rounded-2xl border border-slate-700 p-5 shadow-xl flex flex-col">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <AlertCircle size={20} className="text-orange-400" /> Logi Systemowe
                </h3>
                <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin scrollbar-thumb-slate-600">
                  {logs.map(log => (
                    <div key={log.id} className="p-3 bg-slate-900/50 rounded-xl border-l-4 border-blue-500 text-xs">
                      <div className="flex justify-between mb-1">
                        <span className="font-bold text-blue-400">{log.level}</span>
                        <span className="text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="text-slate-300">{log.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'flora' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plants.map(p => (
                <div key={p.id} className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl hover:border-blue-500/50 transition-all group">
                  <div className="flex justify-between items-start mb-6">
                    <div>
                      <h3 className="text-xl font-bold group-hover:text-blue-400 transition-colors">{p.name}</h3>
                      <span className="text-xs text-slate-500">Czujnik: SN-{1000 + p.id}</span>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-xs font-bold ${p.status === 'OK' || p.status === 'Optymalny' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-400'}`}>
                      {p.status}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="bg-slate-900/50 p-3 rounded-xl">
                      <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                        <Thermometer size={14} /> Temperatura
                      </div>
                      <div className="text-xl font-bold">{p.temperature.toFixed(1)}°C</div>
                    </div>
                    <div className="bg-slate-900/50 p-3 rounded-xl">
                      <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                        <Droplets size={14} /> Wilgotność
                      </div>
                      <div className="text-xl font-bold">{p.humidity.toFixed(1)}%</div>
                    </div>
                    <div className="bg-slate-900/50 p-3 rounded-xl">
                      <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                        <Sun size={14} /> Nasłonecznienie
                      </div>
                      <div className="text-xl font-bold">{p.light} lx</div>
                    </div>
                    <div className="bg-slate-900/50 p-3 rounded-xl">
                      <div className="flex items-center gap-2 text-slate-500 text-xs mb-1">
                        <Activity size={14} /> Zdrowie
                      </div>
                      <div className="text-xl font-bold text-green-400">{p.health.toFixed(1)}%</div>
                    </div>
                  </div>

                  <div className="w-full bg-slate-700 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-green-500 h-full transition-all duration-500"
                      style={{ width: `${p.health}%` }}
                    ></div>
                  </div>
                </div>
              ))}

              <div className="lg:col-span-3 bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl">
                <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                   <Activity size={20} className="text-green-400" /> Analiza Trendów Środowiskowych
                </h3>
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={plants}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" />
                      <YAxis stroke="#94a3b8" />
                      <Tooltip contentStyle={{backgroundColor: '#1e293b', border: 'none', borderRadius: '8px'}} />
                      <Line type="monotone" dataKey="temperature" stroke="#ef4444" strokeWidth={3} />
                      <Line type="monotone" dataKey="humidity" stroke="#3b82f6" strokeWidth={3} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="max-w-2xl mx-auto space-y-6">
              <div className="bg-slate-800 p-8 rounded-3xl border border-slate-700 shadow-xl">
                <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
                  <Settings size={28} className="text-blue-500" /> Konfiguracja Parametrów IoT
                </h3>
                <p className="text-slate-400 mb-8">
                  Zmiany wprowadzone tutaj zostaną automatycznie rozpropagowane do wszystkich powiązanych systemów sterowania i czujników polowych.
                </p>

                <div className="space-y-8">
                  {setpoints.map(s => (
                    <div key={s.id}>
                      <div className="flex justify-between items-end mb-3">
                        <label className="text-sm font-bold text-slate-300 uppercase tracking-wider">{s.name}</label>
                        <span className="text-2xl font-mono text-blue-400">{s.value} {s.unit}</span>
                      </div>
                      <input
                        type="range"
                        min={s.unit === '°C' ? "15" : "30"}
                        max={s.unit === '°C' ? "30" : "80"}
                        step="0.5"
                        value={s.value}
                        onChange={(e) => updateSetpoint(s.id, e.target.value)}
                        className="w-full h-3 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-blue-600"
                      />
                    </div>
                  ))}
                </div>

                <div className="mt-12 p-4 bg-blue-500/10 border border-blue-500/20 rounded-2xl flex gap-4 items-center">
                  <div className="bg-blue-500 p-2 rounded-full">
                    <AlertCircle size={20} className="text-white" />
                  </div>
                  <div className="text-xs text-blue-300 leading-relaxed">
                    <strong>Uwaga:</strong> Logika automatycznej regulacji dba o to, aby zmiany były wprowadzane stopniowo, minimalizując stres dla flory i zużycie energii przez flotę.
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
