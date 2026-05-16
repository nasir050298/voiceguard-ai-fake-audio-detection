import express from 'express';
import cors from 'cors';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import multer from 'multer';
import { v4 as uuid } from 'uuid';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: '*' } });
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'voiceguard_demo_secret_change_in_production';

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

const users = [
  { id: '1', name: 'Ava Morgan', email: 'admin@voiceguard.ai', password: 'password123', role: 'Admin' },
  { id: '2', name: 'Noah Chen', email: 'analyst@voiceguard.ai', password: 'password123', role: 'Audio Analyst' },
  { id: '3', name: 'Mira Patel', email: 'reviewer@voiceguard.ai', password: 'password123', role: 'Forensics Reviewer' }
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, path.join(process.cwd(), 'uploads')),
  filename: (_req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, '-')}`)
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } });

function ensureUploads() {
  import('fs').then(fs => { if (!fs.existsSync(path.join(process.cwd(), 'uploads'))) fs.mkdirSync(path.join(process.cwd(), 'uploads')); });
}
ensureUploads();

function auth(req: any, res: any, next: any) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ message: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    res.status(401).json({ message: 'Invalid token' });
  }
}

function demoAnalyze(fileName: string, size = 0) {
  const seed = (fileName.length + size) % 100;
  const bucket = seed % 3;
  const predictions = ['Real Human Voice', 'Synthetic / Deepfake Voice', 'Suspicious Audio'] as const;
  const risks = bucket === 0 ? 'Low' : bucket === 1 ? 'High' : 'Medium';
  const confidence = Math.min(98, 72 + (seed % 25));
  const artifacts = [
    'Natural prosody with stable pitch contour',
    'Phase inconsistency and vocoder-like high-frequency artifacts',
    'Unusual compression noise and replay-pattern indicators'
  ];
  const models = ['Wav2Vec2 Demo Ensemble', 'RawNet2 Spoofing Template', 'Mel-Spectrogram CNN Demo'];
  return {
    id: uuid(),
    fileName,
    prediction: predictions[bucket],
    confidence,
    risk: risks,
    duration: `${18 + (seed % 130)}s`,
    artifact: artifacts[bucket],
    model: models[bucket],
    summary: bucket === 0
      ? 'The demo engine found stable vocal features and low synthetic-speech indicators.'
      : bucket === 1
        ? 'The demo engine flagged strong synthetic voice artifacts and recommends forensic review.'
        : 'The demo engine found mixed audio artifacts. Manual review is recommended before final decision.',
    createdAt: new Date().toISOString()
  };
}

app.get('/api/health', (_req, res) => res.json({ ok: true, service: 'VoiceGuard AI API' }));

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  const found = users.find(u => u.email === email && u.password === password);
  if (!found) return res.status(401).json({ message: 'Invalid email or password' });
  const user = { name: found.name, email: found.email, role: found.role };
  const token = jwt.sign(user, JWT_SECRET, { expiresIn: '7d' });
  res.json({ token, user });
});

app.post('/api/analyze/audio', auth, upload.single('audio'), (req: any, res) => {
  if (!req.file) return res.status(400).json({ message: 'Audio file is required' });
  const analysis = demoAnalyze(req.file.originalname, req.file.size);
  io.emit('audio-alert', { message: `${analysis.risk} risk audio analyzed: ${analysis.fileName}`, analysis });
  res.json({ analysis });
});

app.get('/api/reports', auth, (_req, res) => {
  res.json({ reports: [
    demoAnalyze('bank-kyc-voice-note.wav', 90210),
    demoAnalyze('viral-social-clip.mp3', 129993),
    demoAnalyze('executive-call-sample.m4a', 74442)
  ]});
});

io.on('connection', socket => {
  console.log('VoiceGuard client connected', socket.id);
  const timer = setInterval(() => {
    socket.emit('audio-alert', { message: 'Realtime monitor: new synthetic-voice pattern scanned' });
  }, 18000);
  socket.on('disconnect', () => clearInterval(timer));
});

server.listen(PORT, () => console.log(`VoiceGuard AI API running at http://localhost:${PORT}`));
