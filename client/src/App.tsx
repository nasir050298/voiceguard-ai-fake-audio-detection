import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { io } from 'socket.io-client';
import {
  AlertTriangle, BarChart3, Bell, BrainCircuit, FileAudio, Fingerprint, Headphones,
  Lock, LogOut, Mic2, Radar, Shield, Siren, Sparkles, UploadCloud, UserCheck, Waves
} from 'lucide-react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Line, LineChart, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis
} from 'recharts';
import api from './lib/api';

type User = { name: string; email: string; role: string } | null;
type Analysis = {
  id: string;
  fileName: string;
  prediction: 'Real Human Voice' | 'Synthetic / Deepfake Voice' | 'Suspicious Audio';
  confidence: number;
  risk: 'Low' | 'Medium' | 'High' | 'Critical';
  duration: string;
  artifact: string;
  model: string;
  summary: string;
  createdAt: string;
};

const nav = [
  ['Dashboard', Shield], ['Audio Analyzer', FileAudio], ['Spectrogram Lab', Waves], ['Voiceprint Review', Fingerprint],
  ['Detection Reports', BarChart3], ['Threat Intelligence', Radar], ['Case Queue', UserCheck], ['Security Center', Lock], ['AI Assistant', BrainCircuit]
] as const;

const kpis = [
  { label: 'Audio Files Analyzed', value: '12,840', trend: '+18.4%', icon: FileAudio },
  { label: 'Fake Audio Detected', value: '2,318', trend: '+6.9%', icon: Siren },
  { label: 'Avg. Confidence', value: '91.7%', trend: '+3.2%', icon: BrainCircuit },
  { label: 'High-Risk Cases', value: '186', trend: '-4.1%', icon: AlertTriangle }
];

const trendData = [
  { day: 'Mon', real: 120, fake: 48, suspicious: 24 },
  { day: 'Tue', real: 150, fake: 63, suspicious: 31 },
  { day: 'Wed', real: 132, fake: 78, suspicious: 42 },
  { day: 'Thu', real: 170, fake: 69, suspicious: 35 },
  { day: 'Fri', real: 190, fake: 91, suspicious: 51 },
  { day: 'Sat', real: 146, fake: 58, suspicious: 28 },
  { day: 'Sun', real: 164, fake: 73, suspicious: 39 }
];

const riskData = [
  { name: 'Low', value: 45 }, { name: 'Medium', value: 27 }, { name: 'High', value: 19 }, { name: 'Critical', value: 9 }
];

const modelData = [
  { name: 'Wav2Vec2', score: 94 }, { name: 'RawNet2', score: 91 }, { name: 'LCNN', score: 89 }, { name: 'Mel-CNN', score: 87 }, { name: 'AST', score: 92 }
];

const cases = [
  { id: 'VG-1048', source: 'Call-center verification', type: 'Voice clone pattern', risk: 'Critical', status: 'Escalated' },
  { id: 'VG-1047', source: 'Social media clip', type: 'Synthetic speech', risk: 'High', status: 'Reviewer assigned' },
  { id: 'VG-1046', source: 'Bank KYC voice note', type: 'Replay attack', risk: 'Medium', status: 'Pending' },
  { id: 'VG-1045', source: 'Newsroom evidence', type: 'Codec manipulation', risk: 'High', status: 'Under review' }
];

function Waveform({ bars = 34, compact = false }: { bars?: number; compact?: boolean }) {
  return <div className="flex h-full items-center justify-center gap-1.5">
    {Array.from({ length: bars }).map((_, i) => <span key={i} className="wavebar" style={{ height: compact ? 36 : 72, animationDelay: `${(i % 9) * .08}s` }} />)}
  </div>;
}

function Login({ onLogin }: { onLogin: (u: User) => void }) {
  const [email, setEmail] = useState('admin@voiceguard.ai');
  const [password, setPassword] = useState('password123');
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('voiceguard_token', data.token);
      localStorage.setItem('voiceguard_user', JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err: any) {
      setError(err?.response?.data?.message || 'Login failed. Please check credentials.');
    }
  };

  return <div className="min-h-screen overflow-hidden px-6 py-8">
    <div className="mx-auto grid max-w-7xl items-center gap-8 lg:grid-cols-[1.1fr_.9fr]">
      <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
        <div className="inline-flex items-center gap-3 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm text-cyan-100">
          <Sparkles className="h-4 w-4 text-cyan-300" /> Audio Forensics AI Platform
        </div>
        <div>
          <h1 className="max-w-4xl text-5xl font-black tracking-tight text-white md:text-7xl">
            VoiceGuard <span className="bg-gradient-to-r from-cyan-300 via-purple-300 to-fuchsia-300 bg-clip-text text-transparent">AI</span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">
            Detect fake audio, voice cloning, replay attacks, and synthetic speech with a professional AI audio-forensics command center.
          </p>
        </div>
        <div className="card scanline h-56 overflow-hidden">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <p className="text-sm uppercase tracking-[.35em] text-cyan-300">Live Waveform Scanner</p>
              <h3 className="mt-1 text-xl font-bold text-white">Synthetic voice artifact monitor</h3>
            </div>
            <Headphones className="h-8 w-8 text-purple-300" />
          </div>
          <Waveform bars={48} />
        </div>
      </motion.div>
      <motion.form initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} onSubmit={submit} className="card mx-auto w-full max-w-md space-y-5 p-7">
        <div className="flex items-center gap-3">
          <div className="rounded-2xl bg-cyan-300/10 p-3 text-cyan-300"><Shield /></div>
          <div>
            <h2 className="text-2xl font-black text-white">Secure Login</h2>
            <p className="text-sm text-slate-400">Access the fake-audio detection console</p>
          </div>
        </div>
        <label className="space-y-2 text-sm text-slate-300">Email
          <div className="input-shell"><Mic2 className="h-5 w-5 text-cyan-300" /><input value={email} onChange={e=>setEmail(e.target.value)} /></div>
        </label>
        <label className="space-y-2 text-sm text-slate-300">Password
          <div className="input-shell"><Lock className="h-5 w-5 text-purple-300" /><input type="password" value={password} onChange={e=>setPassword(e.target.value)} /></div>
        </label>
        {error && <p className="rounded-2xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
        <button className="btn-primary w-full">Enter VoiceGuard AI</button>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-slate-300">
          <p className="font-semibold text-cyan-200">Demo users</p>
          <p>admin@voiceguard.ai / password123</p>
          <p>analyst@voiceguard.ai / password123</p>
          <p>reviewer@voiceguard.ai / password123</p>
        </div>
      </motion.form>
    </div>
  </div>;
}

function Analyzer({ onResult }: { onResult: (a: Analysis) => void }) {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Analysis | null>(null);

  const analyze = async () => {
    if (!file) return;
    setLoading(true);
    const fd = new FormData();
    fd.append('audio', file);
    try {
      const { data } = await api.post('/analyze/audio', fd, { headers: { 'Content-Type': 'multipart/form-data' }});
      setResult(data.analysis);
      onResult(data.analysis);
    } finally { setLoading(false); }
  };

  return <div className="grid gap-5 xl:grid-cols-[.85fr_1.15fr]">
    <div className="card space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[.25em] text-purple-300">Audio Analyzer</p>
          <h2 className="text-2xl font-black text-white">Upload voice sample</h2>
        </div>
        <UploadCloud className="h-9 w-9 text-cyan-300" />
      </div>
      <label className="flex min-h-64 cursor-pointer flex-col items-center justify-center rounded-3xl border border-dashed border-cyan-300/30 bg-cyan-300/5 p-6 text-center transition hover:bg-cyan-300/10">
        <input className="hidden" type="file" accept="audio/*,.wav,.mp3,.m4a,.flac,.ogg" onChange={(e)=>setFile(e.target.files?.[0] || null)} />
        <div className="rounded-full bg-purple-400/10 p-5 text-purple-300"><FileAudio className="h-12 w-12" /></div>
        <h3 className="mt-4 text-xl font-bold text-white">Drop or choose audio file</h3>
        <p className="mt-2 max-w-sm text-sm text-slate-400">Supports MP3, WAV, M4A, FLAC, and OGG demo upload workflows.</p>
        {file && <p className="mt-4 rounded-full bg-cyan-300/10 px-4 py-2 text-sm text-cyan-200">{file.name}</p>}
      </label>
      <button disabled={!file || loading} onClick={analyze} className="btn-primary w-full disabled:cursor-not-allowed disabled:opacity-50">{loading ? 'Analyzing waveform...' : 'Run VoiceGuard Analysis'}</button>
    </div>
    <div className="card scanline min-h-[500px] space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm uppercase tracking-[.25em] text-cyan-300">Spectrogram Preview</p>
          <h2 className="text-2xl font-black text-white">Frequency artifact review</h2>
        </div>
        <Waves className="h-9 w-9 text-purple-300" />
      </div>
      <div className="spectrogram h-48 rounded-3xl border border-cyan-300/20 opacity-90" />
      <div className="h-28 rounded-3xl border border-purple-300/20 bg-slate-950/40 p-4"><Waveform bars={44} compact /></div>
      {result ? <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 md:grid-cols-2">
        <div className="rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-5">
          <p className="text-sm text-slate-300">Prediction</p><h3 className="mt-1 text-xl font-black text-white">{result.prediction}</h3>
          <p className="mt-3 text-sm text-slate-300">{result.summary}</p>
        </div>
        <div className="rounded-3xl border border-purple-300/20 bg-purple-400/10 p-5">
          <p className="text-sm text-slate-300">Risk Score</p><h3 className="mt-1 text-4xl font-black text-white">{result.confidence}%</h3>
          <p className="mt-3 text-sm text-purple-200">{result.risk} risk · {result.artifact}</p>
        </div>
      </motion.div> : <p className="rounded-3xl border border-white/10 bg-white/5 p-5 text-slate-400">Upload an audio file and run analysis to generate a simulated fake-audio detection report.</p>}
    </div>
  </div>;
}

function Dashboard({ latest }: { latest: Analysis | null }) {
  return <div className="space-y-5">
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
      {kpis.map((k, i) => <motion.div key={k.label} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i*.06 }} className="card">
        <div className="flex items-start justify-between"><div><p className="text-sm text-slate-400">{k.label}</p><h3 className="mt-2 text-3xl font-black text-white">{k.value}</h3></div><k.icon className="h-8 w-8 text-cyan-300" /></div>
        <p className="mt-5 text-sm text-purple-200">{k.trend} this week</p>
      </motion.div>)}
    </div>
    <div className="grid gap-5 xl:grid-cols-[1.25fr_.75fr]">
      <div className="card h-96">
        <h2 className="mb-5 text-xl font-black text-white">Audio detection trend</h2>
        <ResponsiveContainer width="100%" height="85%"><AreaChart data={trendData}><defs><linearGradient id="fake" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#a855f7" stopOpacity={0.7}/><stop offset="95%" stopColor="#a855f7" stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.15)"/><XAxis dataKey="day" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip contentStyle={{ background:'#0f172a', border:'1px solid rgba(34,211,238,.25)', borderRadius:18 }}/><Area type="monotone" dataKey="real" stroke="#22d3ee" fill="rgba(34,211,238,.16)"/><Area type="monotone" dataKey="fake" stroke="#a855f7" fill="url(#fake)"/><Area type="monotone" dataKey="suspicious" stroke="#f472b6" fill="rgba(244,114,182,.10)"/></AreaChart></ResponsiveContainer>
      </div>
      <div className="card h-96">
        <h2 className="mb-5 text-xl font-black text-white">Risk distribution</h2>
        <ResponsiveContainer width="100%" height="80%"><PieChart><Pie data={riskData} dataKey="value" innerRadius={68} outerRadius={108} paddingAngle={4}>{riskData.map((_, i)=><Cell key={i} fill={["#22d3ee", "#a855f7", "#f472b6", "#ef4444"][i]} />)}</Pie><Tooltip contentStyle={{ background:'#0f172a', border:'1px solid rgba(34,211,238,.25)', borderRadius:18 }}/></PieChart></ResponsiveContainer>
      </div>
    </div>
    {latest && <div className="card border-cyan-300/30">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between"><div><p className="text-sm uppercase tracking-[.25em] text-cyan-300">Latest Analysis</p><h3 className="text-2xl font-black text-white">{latest.fileName}</h3></div><span className="rounded-full bg-purple-400/15 px-4 py-2 text-purple-100">{latest.prediction}</span></div>
      <p className="mt-3 text-slate-300">{latest.summary}</p>
    </div>}
  </div>;
}

function GenericPage({ title, subtitle, icon: Icon }: { title: string; subtitle: string; icon: any }) {
  return <div className="space-y-5">
    <div className="card flex items-center justify-between"><div><p className="text-sm uppercase tracking-[.25em] text-cyan-300">VoiceGuard Module</p><h2 className="mt-2 text-3xl font-black text-white">{title}</h2><p className="mt-2 max-w-2xl text-slate-400">{subtitle}</p></div><Icon className="hidden h-12 w-12 text-purple-300 md:block" /></div>
    <div className="grid gap-5 lg:grid-cols-3">
      {cases.map((c, i) => <motion.div key={c.id} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i*.05 }} className="card">
        <div className="flex items-center justify-between"><span className="text-sm text-slate-400">{c.id}</span><span className="rounded-full bg-cyan-300/10 px-3 py-1 text-xs text-cyan-200">{c.risk}</span></div>
        <h3 className="mt-4 text-lg font-bold text-white">{c.type}</h3><p className="mt-2 text-sm text-slate-400">{c.source}</p><p className="mt-4 text-sm text-purple-200">{c.status}</p>
      </motion.div>)}
    </div>
    <div className="card h-80"><ResponsiveContainer width="100%" height="100%"><BarChart data={modelData}><CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,.15)"/><XAxis dataKey="name" stroke="#94a3b8"/><YAxis stroke="#94a3b8"/><Tooltip contentStyle={{ background:'#0f172a', border:'1px solid rgba(34,211,238,.25)', borderRadius:18 }}/><Bar dataKey="score" radius={[12,12,0,0]} fill="#22d3ee" /></BarChart></ResponsiveContainer></div>
  </div>;
}

export default function App() {
  const [user, setUser] = useState<User>(() => JSON.parse(localStorage.getItem('voiceguard_user') || 'null'));
  const [active, setActive] = useState('Dashboard');
  const [latest, setLatest] = useState<Analysis | null>(null);
  const [alerts, setAlerts] = useState<string[]>([]);

  useEffect(() => {
    const socket = io('http://localhost:5000');
    socket.on('audio-alert', (a) => setAlerts(prev => [a.message, ...prev].slice(0, 4)));
    return () => { socket.disconnect(); };
  }, []);

  const page = useMemo(() => {
    if (active === 'Dashboard') return <Dashboard latest={latest} />;
    if (active === 'Audio Analyzer') return <Analyzer onResult={setLatest} />;
    const Icon = nav.find(([n])=>n===active)?.[1] || Shield;
    return <GenericPage title={active} icon={Icon} subtitle="Demo module with audio forensics cards, reviewer queues, model analytics, and security-oriented visual reporting." />;
  }, [active, latest]);

  if (!user) return <Login onLogin={setUser} />;

  return <div className="flex min-h-screen">
    <aside className="hidden w-80 shrink-0 border-r border-cyan-300/10 bg-slate-950/50 p-5 backdrop-blur-xl xl:block">
      <div className="mb-8 flex items-center gap-3 rounded-3xl border border-cyan-300/20 bg-cyan-300/10 p-4">
        <div className="rounded-2xl bg-gradient-to-br from-cyan-300 to-purple-400 p-3 text-slate-950"><Shield /></div>
        <div><h1 className="text-xl font-black text-white">VoiceGuard AI</h1><p className="text-xs text-slate-400">Audio Forensics Command Center</p></div>
      </div>
      <nav className="space-y-2">
        {nav.map(([label, Icon]) => <button key={label} onClick={()=>setActive(label)} className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3 text-left text-sm font-semibold transition ${active===label ? 'bg-cyan-300 text-slate-950 shadow-glow' : 'text-slate-300 hover:bg-white/5 hover:text-white'}`}><Icon className="h-5 w-5" />{label}</button>)}
      </nav>
    </aside>
    <main className="flex-1 p-4 md:p-7">
      <header className="card mb-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div><p className="text-sm uppercase tracking-[.28em] text-cyan-300">Fake Audio Detection</p><h2 className="mt-1 text-3xl font-black text-white">{active}</h2></div>
        <div className="flex flex-wrap items-center gap-3">
          {alerts[0] && <div className="hidden max-w-xs rounded-2xl border border-fuchsia-300/20 bg-fuchsia-400/10 px-4 py-3 text-sm text-fuchsia-100 lg:block"><Bell className="mr-2 inline h-4 w-4" />{alerts[0]}</div>}
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-2 text-sm"><span className="text-slate-400">{user.role}</span><p className="font-bold text-white">{user.name}</p></div>
          <button onClick={()=>{localStorage.clear(); setUser(null)}} className="btn-secondary"><LogOut className="inline h-4 w-4" /> Logout</button>
        </div>
      </header>
      {page}
    </main>
  </div>;
}
