const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || 'unesco_dyslexia_reader_super_secret_key_2026';
const DB_PATH = path.join(__dirname, 'data', 'db.json');

// Middleware
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Persistent Database Utilities
function loadDb() {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initialDb = { users: [], settings: {}, articles: [], sessions: [] };
      fs.writeFileSync(DB_PATH, JSON.stringify(initialDb, null, 2), 'utf-8');
      return initialDb;
    }
    const raw = fs.readFileSync(DB_PATH, 'utf-8');
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error reading db.json:', err);
    return { users: [], settings: {}, articles: [], sessions: [] };
  }
}

function saveDb(data) {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), 'utf-8');
    return true;
  } catch (err) {
    console.error('Error writing db.json:', err);
    return false;
  }
}

// Auth Middleware
function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ success: false, message: 'Access token required' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ success: false, message: 'Invalid or expired token' });
    }
    req.user = decoded;
    next();
  });
}

// -------------------------------------------------------------
// Core System & Health Endpoints
// -------------------------------------------------------------
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    project: 'UNESCO Dyslexia Text Reader API',
    version: '1.0.0',
    documentation: '/api/info',
    health: '/api/health'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    server: 'Node.js Express REST Engine',
    port: PORT
  });
});

app.get('/api/info', (req, res) => {
  res.json({
    name: 'UNESCO Dyslexia Assistive Reader API',
    initiative: 'UNESCO SDG 4: Inclusive & Equitable Quality Education',
    description: 'Empowering neurodivergent readers with sensory-adaptive typography, text-to-speech synchronized tracking, and cognitive comprehension tooling.',
    endpoints: {
      auth: ['POST /api/auth/register', 'POST /api/auth/login', 'GET /api/auth/me', 'PUT /api/auth/profile'],
      readerSettings: ['GET /api/user/settings', 'PUT /api/user/settings'],
      articles: ['GET /api/articles', 'GET /api/articles/:id', 'POST /api/articles', 'DELETE /api/articles/:id'],
      sessions: ['POST /api/sessions/complete', 'GET /api/analytics/dashboard'],
      assistiveTools: ['POST /api/reader/process-text']
    }
  });
});

// -------------------------------------------------------------
// Authentication Endpoints
// -------------------------------------------------------------
app.post('/api/auth/register', (req, res) => {
  const { name, email, password, role = 'learner', readingLevel = 'Intermediate' } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, message: 'Name, email, and password are required' });
  }

  const db = loadDb();
  const existing = db.users.find(u => u.email.toLowerCase() === email.toLowerCase());
  if (existing) {
    return res.status(409).json({ success: false, message: 'User with this email already exists' });
  }

  const newUser = {
    id: `usr_${Date.now()}`,
    name,
    email,
    password, // For production use bcrypt
    role,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name)}`,
    joinedAt: new Date().toISOString(),
    readingLevel,
    bio: 'Learner exploring dyslexia-friendly reading techniques.'
  };

  db.users.push(newUser);

  // Default reader settings
  db.settings[newUser.id] = {
    fontFamily: 'OpenDyslexic',
    fontSize: 20,
    letterSpacing: 2.0,
    lineHeight: 1.8,
    wordSpacing: 2.5,
    colorOverlay: 'cream',
    bionicReading: true,
    speechRate: 1.0,
    speechPitch: 1.0,
    speechVoice: 'en-US',
    readingRuler: true,
    highContrast: false
  };

  saveDb(db);

  const token = jwt.sign(
    { id: newUser.id, email: newUser.email, role: newUser.role, name: newUser.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.status(201).json({
    success: true,
    message: 'User registered successfully',
    token,
    user: {
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      role: newUser.role,
      avatar: newUser.avatar,
      readingLevel: newUser.readingLevel
    }
  });
});

app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password required' });
  }

  const db = loadDb();
  const user = db.users.find(
    u => u.email.toLowerCase() === email.toLowerCase() && u.password === password
  );

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: '7d' }
  );

  res.json({
    success: true,
    message: 'Login successful',
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      avatar: user.avatar,
      readingLevel: user.readingLevel,
      bio: user.bio
    }
  });
});

app.get('/api/auth/me', authenticateToken, (req, res) => {
  const db = loadDb();
  const user = db.users.find(u => u.id === req.user.id);
  if (!user) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }
  const { password, ...safeUser } = user;
  res.json({ success: true, user: safeUser });
});

app.put('/api/auth/profile', authenticateToken, (req, res) => {
  const { name, bio, readingLevel, avatar } = req.body;
  const db = loadDb();
  const userIndex = db.users.findIndex(u => u.id === req.user.id);
  if (userIndex === -1) {
    return res.status(404).json({ success: false, message: 'User not found' });
  }

  if (name) db.users[userIndex].name = name;
  if (bio !== undefined) db.users[userIndex].bio = bio;
  if (readingLevel) db.users[userIndex].readingLevel = readingLevel;
  if (avatar) db.users[userIndex].avatar = avatar;

  saveDb(db);
  const { password, ...safeUser } = db.users[userIndex];
  res.json({ success: true, message: 'Profile updated successfully', user: safeUser });
});

// -------------------------------------------------------------
// Dyslexia Assistive Settings Endpoints
// -------------------------------------------------------------
app.get('/api/user/settings', (req, res) => {
  const authHeader = req.headers['authorization'];
  let userId = 'usr_001'; // Default guest / demo learner
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.id;
    } catch (_) {}
  }

  const db = loadDb();
  const userSettings = db.settings[userId] || {
    fontFamily: 'OpenDyslexic',
    fontSize: 20,
    letterSpacing: 2.0,
    lineHeight: 1.8,
    wordSpacing: 2.5,
    colorOverlay: 'cream',
    bionicReading: true,
    speechRate: 1.0,
    speechPitch: 1.0,
    speechVoice: 'en-US',
    readingRuler: true,
    highContrast: false
  };

  res.json({ success: true, settings: userSettings });
});

app.put('/api/user/settings', (req, res) => {
  const authHeader = req.headers['authorization'];
  let userId = 'usr_001';
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.id;
    } catch (_) {}
  }

  const db = loadDb();
  db.settings[userId] = {
    ...(db.settings[userId] || {}),
    ...req.body
  };

  saveDb(db);
  res.json({ success: true, message: 'Settings saved', settings: db.settings[userId] });
});

// -------------------------------------------------------------
// Articles & Reading Material Endpoints
// -------------------------------------------------------------
app.get('/api/articles', (req, res) => {
  const { language, category, difficulty, search } = req.query;
  const db = loadDb();
  let list = db.articles || [];

  if (language) {
    list = list.filter(a => a.language.toLowerCase().includes(language.toLowerCase()));
  }
  if (category) {
    list = list.filter(a => a.category.toLowerCase() === category.toLowerCase());
  }
  if (difficulty) {
    list = list.filter(a => a.difficulty.toLowerCase() === difficulty.toLowerCase());
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(a => a.title.toLowerCase().includes(q) || a.content.toLowerCase().includes(q));
  }

  res.json({ success: true, count: list.length, articles: list });
});

app.get('/api/articles/:id', (req, res) => {
  const db = loadDb();
  const article = (db.articles || []).find(a => a.id === req.params.id);
  if (!article) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }
  res.json({ success: true, article });
});

app.post('/api/articles', (req, res) => {
  const { title, content, language = 'en-US', category = 'General', difficulty = 'Medium', unescoTheme = 'Inclusive Reading' } = req.body;
  if (!title || !content) {
    return res.status(400).json({ success: false, message: 'Title and content are required' });
  }

  const db = loadDb();
  const wordCount = content.trim().split(/\s+/).length;
  const estimatedMin = Math.max(1, Math.round(wordCount / 120));

  const newArticle = {
    id: `art_${Date.now()}`,
    title,
    content,
    language,
    category,
    difficulty,
    estimatedReadingTime: `${estimatedMin} min`,
    unescoTheme,
    createdAt: new Date().toISOString(),
    author: req.body.author || 'Custom Learner Upload'
  };

  db.articles.unshift(newArticle);
  saveDb(db);
  res.status(201).json({ success: true, message: 'Article added successfully', article: newArticle });
});

app.delete('/api/articles/:id', (req, res) => {
  const db = loadDb();
  const initialLen = db.articles.length;
  db.articles = db.articles.filter(a => a.id !== req.params.id);
  if (db.articles.length === initialLen) {
    return res.status(404).json({ success: false, message: 'Article not found' });
  }
  saveDb(db);
  res.json({ success: true, message: 'Article deleted successfully' });
});

// -------------------------------------------------------------
// Reading Sessions & Cognitive Analytics Endpoints
// -------------------------------------------------------------
app.post('/api/sessions/complete', (req, res) => {
  const { userId = 'usr_001', articleId, durationSeconds = 60, wordsRead = 100, comprehensionScore = 80 } = req.body;
  const db = loadDb();

  const minutes = durationSeconds / 60;
  const wpm = minutes > 0 ? Math.round(wordsRead / minutes) : 0;

  const newSession = {
    id: `ses_${Date.now()}`,
    userId,
    articleId,
    durationSeconds,
    wordsRead,
    wpm,
    completed: true,
    comprehensionScore,
    timestamp: new Date().toISOString()
  };

  db.sessions = db.sessions || [];
  db.sessions.push(newSession);
  saveDb(db);

  res.status(201).json({ success: true, message: 'Session recorded', session: newSession });
});

app.get('/api/analytics/dashboard', (req, res) => {
  const authHeader = req.headers['authorization'];
  let userId = 'usr_001';
  if (authHeader) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, JWT_SECRET);
      userId = decoded.id;
    } catch (_) {}
  }

  const db = loadDb();
  const userSessions = (db.sessions || []).filter(s => s.userId === userId);

  const totalWords = userSessions.reduce((acc, cur) => acc + (cur.wordsRead || 0), 0);
  const totalSeconds = userSessions.reduce((acc, cur) => acc + (cur.durationSeconds || 0), 0);
  const avgWpm = userSessions.length > 0
    ? Math.round(userSessions.reduce((acc, cur) => acc + (cur.wpm || 0), 0) / userSessions.length)
    : 85;
  const avgComprehension = userSessions.length > 0
    ? Math.round(userSessions.reduce((acc, cur) => acc + (cur.comprehensionScore || 0), 0) / userSessions.length)
    : 88;

  res.json({
    success: true,
    analytics: {
      userId,
      totalSessions: userSessions.length,
      totalWordsRead: totalWords,
      totalReadingMinutes: Math.round(totalSeconds / 60),
      averageWPM: avgWpm,
      averageComprehension: `${avgComprehension}%`,
      readingStreakDays: 4,
      fluencyLevel: avgWpm > 100 ? 'Fluent' : 'Developing Reader',
      recentSessions: userSessions.slice(-5)
    }
  });
});

// -------------------------------------------------------------
// Assistive Reader NLP & Syllable Processing
// -------------------------------------------------------------
app.post('/api/reader/process-text', (req, res) => {
  const { text = '' } = req.body;
  if (!text) {
    return res.status(400).json({ success: false, message: 'Text is required' });
  }

  // Simple bionic reading formatter (bold first 40-50% of each word)
  const words = text.split(/\s+/);
  const bionicWords = words.map(w => {
    if (w.length <= 3) {
      return { original: w, prefix: w.slice(0, 1), suffix: w.slice(1) };
    }
    const mid = Math.ceil(w.length * 0.45);
    return {
      original: w,
      prefix: w.slice(0, mid),
      suffix: w.slice(mid)
    };
  });

  const wordCount = words.length;
  const sentenceCount = text.split(/[.!?]+/).filter(Boolean).length || 1;
  const readingEaseScore = Math.min(100, Math.max(30, Math.round(206.835 - 1.015 * (wordCount / sentenceCount))));

  res.json({
    success: true,
    processed: {
      wordCount,
      sentenceCount,
      readingEaseScore,
      bionicPreview: bionicWords.slice(0, 30),
      recommendedSpeedRate: readingEaseScore < 50 ? 0.85 : 1.0
    }
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 Dyslexia Text Reader Backend running on port ${PORT}`);
  console.log(`🔗 Live API: http://localhost:${PORT}/api/health`);
  console.log(`🌐 System Info: http://localhost:${PORT}/api/info`);
  console.log(`=======================================================`);
});
