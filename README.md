# 📖 LexiLumina — UNESCO Cognitive Literacy Engine (SDG 4)

[![UNESCO SDG 4](https://img.shields.io/badge/UNESCO-SDG%204%3A%20Inclusive%20Quality%20Education-blue.svg)](https://sdgs.un.org/goals/goal4)
[![React](https://img.shields.io/badge/Frontend-React%20SPA-61DAFB?logo=react&logoColor=black)](https://reactjs.org/)
[![Node.js](https://img.shields.io/badge/Backend-Node.js%20%2F%20Express%204-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![Typography](https://img.shields.io/badge/Typography-OpenDyslexic-orange)](https://opendyslexic.org/)

**LexiLumina** is an assistive literacy application designed for neurodivergent learners, individuals with dyslexia, and educators. Aligned with the **United Nations Sustainable Development Goal 4 (SDG 4 — Quality & Inclusive Education for All)**, LexiLumina provides synchronized multi-sensory reading aids, adaptive typography, and cognitive tracking.

---

## 🌟 Key Features

### 🔤 Adaptive Typography & Dyslexia-Optimized Formatting
- **OpenDyslexic & Lexend Fonts**: Weighted baselines to prevent letter inversion and rotation.
- **Custom Kerning & Spacing**: Adjustable letter spacing, line height, and word spacing to reduce visual crowding.
- **Bionic Reading Mode**: Algorithmic bolding of word prefixes to guide saccadic eye movements.

### 🔊 Synchronized Audio-Visual Highlighting
- **Web Speech Synthesis Engine**: Real-time text-to-speech with granular control over speed, pitch, and voice accents.
- **Word-Level Boundary Tracking**: Real-time synchronous word highlighting that keeps eyes locked on spoken words.

### 🎨 Visual Sensory Overlays & Focus Tools
- **Color Overlays / Tint Filters**: Soft cream, warm peach, soft blue, and mint green overlays to alleviate Scotopic Sensitivity (Irlen Syndrome).
- **Interactive Reading Ruler**: Focus guide that follows reading progress and eliminates line jumping.

### 📊 Cognitive Analytics & Learner Portal
- **Session Tracking**: Real-time reading duration, average WPM, and comprehension stats.
- **Researcher & Educator Portal**: Longitudinal analytics to monitor reading progress and reading-session milestones.

### 🔒 Enterprise-Ready REST API & Security
- **Authentication**: JWT-based session security with role-based access control (`learner`, `researcher`, `admin`).
- **REST Endpoints**: Full CRUD for articles, customized typography settings, reading sessions, and user profiles.

---

## 🏗️ Architecture Overview

```mermaid
flowchart LR
    subgraph ClientTier ["Frontend Tier (React SPA - Port 3005)"]
        SpeechSynth["Web Speech Synthesis API<br/>(SpeechSynthesisUtterance)"]
        Typography["Dyslexia Font Layer<br/>(OpenDyslexic Regular)"]
        HighlightEngine["Synchronized Word Highlighter<br/>(renderHighlight / boundary tracking)"]
        ReaderControls["Reader Controls<br/>(Play, Stop, Rate, Overlay)"]
    end

    subgraph ServerTier ["Server Tier (Node.js + Express 4 - Port 5001)"]
        CORS["CORS Middleware"]
        JWTAuth["JWT Security & Auth Middleware"]
        
        subgraph Controllers ["REST API Controllers"]
            AuthCtrl["/api/auth (register, login, me, profile)"]
            SettingsCtrl["/api/user/settings (typography, speech)"]
            ArticlesCtrl["/api/articles (library, stories, policy)"]
            SessionsCtrl["/api/sessions, /api/analytics"]
            NLPCtrl["/api/reader/process-text"]
        end
    end

    subgraph DataTier ["Data Persistence Tier"]
        DBStore[("Persistent JSON Storage<br/>backend/data/db.json")]
    end

    ClientTier -->|HTTP REST + Bearer Token| CORS
    CORS --> JWTAuth
    JWTAuth --> Controllers
    Controllers --> DBStore
```

---

## 🚀 Quick Start Guide

### Prerequisites
- [Node.js](https://nodejs.org/) (v16+ recommended)
- `npm` or `yarn`

### 1. Start the Backend API Server
```bash
cd backend
npm install
npm start
```
* The API will run at `http://localhost:5001`
* Health check: `http://localhost:5001/api/health`
* Documentation endpoint: `http://localhost:5001/api/info`

### 2. Start the Frontend Client
In a new terminal:
```bash
cd dyslexia-reader
npm install
npm start
```
* The React application will launch at `http://localhost:3005` (or `http://localhost:3000`).

---

## 👥 Default Demo Credentials

The backend comes pre-seeded with sample user accounts for quick evaluation:

| Role | Email | Password |
| :--- | :--- | :--- |
| **Learner** | `alex@unesco-literacy.org` | `password123` |
| **Researcher / Admin** | `elena@unesco-literacy.org` | `adminpassword` |

---

## 📁 Repository Structure

```
├── WORKFLOW.md              # Technical system specification & architecture documentation
├── .gitignore               # Ignored dependencies, build outputs, and logs
├── backend/
│   ├── data/
│   │   └── db.json          # Persistent file-based JSON database
│   ├── package.json         # Backend dependencies (Express, CORS, JWT)
│   └── server.js            # Express REST server implementation
└── dyslexia-reader/
    ├── package.json         # Frontend dependencies (React SPA)
    ├── public/              # HTML template, favicons, fonts
    └── src/
        ├── components/      # UI components (Header, Highlighter, PlayerDeck, etc.)
        ├── services/        # API communication & security service
        ├── views/           # Views (LoginGateway, LearnerDashboard, ResearcherPortal)
        ├── App.js           # Core state management & routing
        └── index.js         # React entry point
```

---

## 🤝 UNESCO SDG 4 Alignment

LexiLumina directly addresses **Target 4.5** (*Eliminating gender disparities and ensuring equal access to all levels of education and vocational training for the vulnerable, including persons with disabilities*) and **Target 4.6** (*Ensuring that all youth and a substantial proportion of adults achieve literacy and numeracy*).

---

## 📄 License

This project is open-source under the MIT License.
