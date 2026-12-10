# 📘 Dyslexia Text Reader — Master System Workflow & Technical Architecture

This document serves as the master technical specification and operational guide for the **Dyslexia Text Reader** platform — an inclusive, assistive literacy application aligned with the **UNESCO SDG 4 (Quality Inclusive Education for All)** framework.

---

## 🌐 Live Service Links & Ports

| Component | Port | Live Link | Status | Description |
| :--- | :--- | :--- | :--- | :--- |
| 🖥️ **Frontend Client** | `3005` | [http://localhost:3005/](http://localhost:3005/) | **Active** | React Assistive Reader SPA with speech synthesis & OpenDyslexic typography |
| ⚙️ **Backend REST API** | `5001` | [http://localhost:5001/api/health](http://localhost:5001/api/health) | **Active** | Node.js Express REST Engine, JWT Auth, Reader Settings & Cognitive Analytics |
| 📋 **API Documentation** | `5001` | [http://localhost:5001/api/info](http://localhost:5001/api/info) | **Active** | Detailed endpoint directory & UNESCO initiative metadata |

---

## 🏗️ End-to-End System Topology

```mermaid
flowchart LR
    subgraph ClientTier ["Frontend Tier (React SPA - Port 3005)"]
        SpeechSynth["Web Speech Synthesis API<br/>(SpeechSynthesisUtterance)"]
        Typography["Dyslexia Font Layer<br/>(OpenDyslexic Regular)"]
        HighlightEngine["Synchronized Word Highlighter<br/>(renderHighlight / boundary tracking)"]
        ReaderControls["Reader Controls<br/>(Play, Stop, Rate, Overlay)"]
    end

    subgraph ServerTier ["Server Tier (Node.js + Express 4 - Port 5001)"]
        CORS["CORS Middleware<br/>(Cross-Origin Resource Sharing)"]
        JWTAuth["JWT Security & Auth Middleware<br/>(authenticateToken)"]
        
        subgraph Controllers ["REST API Controllers"]
            AuthCtrl["/api/auth (register, login, me, profile)"]
            SettingsCtrl["/api/user/settings (typography, colors, speech)"]
            ArticlesCtrl["/api/articles (UNESCO library, stories, news)"]
            SessionsCtrl["/api/sessions, /api/analytics (WPM, comprehension)"]
            NLPCtrl["/api/reader/process-text (bionic reading, readability)"]
        end
    end

    subgraph DataTier ["Data Persistence Tier"]
        DBStore[("Persistent JSON Storage<br/>backend/data/db.json")]
    end

    ClientTier -->|HTTP REST with Bearer Token| CORS
    CORS --> JWTAuth
    JWTAuth --> Controllers
    Controllers --> DBStore
```

---

## 🔑 Default Credentials & Demo Accounts

| Role | Email | Password | Purpose |
| :--- | :--- | :--- | :--- |
| 🧑‍🎓 **Learner** | `alex@unesco-literacy.org` | `password123` | Intermediate learner with active reading sessions & personalized typography |
| 👩‍🏫 **Admin / Researcher** | `elena@unesco-literacy.org` | `adminpassword` | UNESCO inclusive education specialist managing articles & analytics |

---

## 📡 REST API Directory

### 1. Authentication
* `POST /api/auth/register` — Register a new student/educator profile
* `POST /api/auth/login` — Sign in and receive a 7-day JWT token
* `GET /api/auth/me` — Retrieve authenticated user profile *(Requires Bearer Token)*
* `PUT /api/auth/profile` — Update user profile details *(Requires Bearer Token)*

### 2. Dyslexia Assistive Settings
* `GET /api/user/settings` — Get reader settings (font, letter/word spacing, color tint overlays, bionic reading)
* `PUT /api/user/settings` — Update reader preferences

### 3. Reading Library (UNESCO & Dyslexia Curated Content)
* `GET /api/articles` — Retrieve articles (supports `?language=`, `?category=`, `?difficulty=`, `?search=`)
* `GET /api/articles/:id` — Retrieve full article by ID
* `POST /api/articles` — Create a new reading text or learner upload
* `DELETE /api/articles/:id` — Delete an article

### 4. Reading Sessions & Analytics
* `POST /api/sessions/complete` — Record completed reading session (duration, words read, WPM, comprehension score)
* `GET /api/analytics/dashboard` — Overview statistics (WPM, total words, reading streak, comprehension rate)

### 5. Assistive Text Processing
* `POST /api/reader/process-text` — Computes Flesch readability ease, syllable splits, and bionic reading fixation tokens

---

## ⚡ Quick Operational Commands

### Launch Frontend (Port 3005)
```powershell
cd "D:\PROJECT_S\Dyslexia Text Reader\dyslexia-reader"
$env:PORT=3005; npm start
```

### Launch Backend (Port 5001)
```powershell
cd "D:\PROJECT_S\Dyslexia Text Reader\backend"
$env:PORT=5001; npm start
```
