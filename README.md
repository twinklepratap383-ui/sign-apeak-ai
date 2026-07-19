# 🌐 SignSpeak AI — Real-Time Sign Language Translation & SaaS Suite

> Instantly translate sign language into speech and grammatically natural text using low-latency browser-side computer vision (MediaPipe Hands), advanced AI correction (Google Gemini-3.5-Flash), and an interactive gamified learning platform.

---

## 🚀 Executive System Overview

**SignSpeak AI** is a cutting-edge full-stack solution bridging the communication gap between Sign Language users and non-signers. Using a desktop camera feed, the application extracts hand landmark coordinates at 30+ frames per second directly in the web browser. Those raw gestures are recognized as semantic tokens and securely transmitted to an Express backend proxy. On the server side, **Google Gemini-3.5-Flash** transforms disjointed words into beautifully punctuated, natural English phrases in real time.

```
       +--------------------+      Frames @ 30fps     +--------------------------+
       |   Client Camera    | ---------------------> |  MediaPipe Hands Engine  |
       +--------------------+                        +--------------------------+
                 ^                                                 |
                 | WebRTC Video Streams                            | Coordinates Matrix (L-21 / S-3D)
                 v                                                 v
       +--------------------+                        +--------------------------+
       |  Video Call Feed   | <--------------------- | Dense Neural Classifier  |
       +--------------------+                        +--------------------------+
                 |                                                 |
                 | Raw Text Logs (e.g. "I WANT WATER")             | Raw Semantic Tokens
                 v                                                 v
       +--------------------+      HTTP POST request  +--------------------------+
       |   Voice Speech     | <--------------------- |  Express /api/translate  |
       |  Synthesis (TTS)   |                        +--------------------------+
       +--------------------+                                      |
                                                                   | Proxy with Secure Token
                                                                   v
                                                     +--------------------------+
                                                     | Google Gemini 3.5 LLM    |
                                                     +--------------------------+
```

---

## ✨ Primary Capabilities & Views

SignSpeak AI hosts **13 cohesive modules** accessible via an elegant, responsive glassmorphism navigation sidebar:

| Module / View | Path / ID | Functional Purpose & Key Features |
| :--- | :--- | :--- |
| **🏠 Portal Hub** | `landing` | Beautiful hero display detailing the product value proposition, CTA shortcuts, and dynamic service statuses. |
| **📊 Dashboard** | `dashboard` | Academic HUD tracking daily progress, accumulated XP, current learning streak, unlocked badges, and raw session logs. |
| **📹 Live Translator** | `translator` | Full camera canvas overlay with real-time MediaPipe skeletal coordinates, automatic letter/word assembly queues, Text-to-Speech (TTS) vocalization, and instant AI punctuation. |
| **🎓 Learning Center** | `learning` | Gamified interactive curriculum featuring vocabulary lessons, quiz widgets, and real-time landmark testing with interactive visual feedback. |
| **⚙️ Custom Trainer** | `trainer` | ML training sandbox permitting developers and users to record custom gesture coordinate matrices (XYZ coordinates) and map them to custom labels. |
| **🚶 3D Avatar Signer** | `avatar` | Virtual reference puppet translating written text back into fluid ASL visual movements, providing a closed-loop sign training sandbox. |
| **📞 Video Call Bridge** | `call` | Interactive WebRTC-style peer calling simulator equipped with inline chat transcriptions and automatic live sign-to-text translations. |
| **🚨 Emergency AA+**| `emergency` | Dedicated offline-safe crisis communication panel featuring quick tactile cards, rapid acoustic alerts, and offline translation fallback engines. |
| **📈 Analytics Suite** | `analytics` | High-fidelity interactive Recharts charts parsing translation precision trends, training metrics distributions, and historical learning performance. |
| **💎 SaaS Plans** | `pricing` | Premium SaaS tiers selector (Basic, Professional, Enterprise SLA) containing comprehensive service comparison matrices. |
| **⚙️ System Settings** | `settings` | Application configuration console managing camera video resolution feeds, speech synthesis voice pitch, and dark mode overrides. |
| **📖 Developer Docs** | `docs` | On-platform system topology diagrams, entity-relationship database schemas, and REST API specification endpoints. |
| **🛠️ Hardware Test Rig**| `debug` | Real-time diagnostic monitor showing canvas frame rate metrics, camera feed statuses, and sequential script loaders. |

---

## 🛠️ Technology Stack

* **Frontend:** React 19 (TypeScript), Vite 6, Tailwind CSS v4, Lucide-React Icons.
* **Animations:** Motion Framework (`motion/react`).
* **Skeletal Computer Vision:** `@mediapipe/hands` & `@mediapipe/camera_utils` loaded sequentially from jsDelivr CDN.
* **Server-Side API:** Node.js Express Server, tsx compiler, dotenv.
* **LLM Engine:** `@google/genai` (Google Gemini-3.5-Flash Core Model).
* **Data Visualization:** Recharts (SVG Responsive Charts).
* **Bundle Optimizer:** CJS Server bundling via `esbuild` to prevent native Node runtime ES Module collisions.

---

## 📂 Project Structure Directory

```
├── .env.example              # Variables configuration template (Port, Gemini API keys)
├── .gitignore                # Paths ignored from repository control
├── index.html                # Vite client HTML template container
├── metadata.json             # AI Studio applet permissions and capabilities manifesto
├── package.json              # App dependencies, CLI script bindings
├── server.ts                 # Full-stack Node Express Server routing with Vite middlewares
├── tsconfig.json             # TypeScript compiler policies
├── vite.config.ts            # Vite asset bundler configuration and Tailwind CSS integrations
└── src/
    ├── main.tsx              # Application entry bootstrap
    ├── App.tsx               # Primary Layout shell, Global Navigation, and Unified State Hub
    ├── types.ts              # Global TypeScript interfaces (UserProgress, Session Logs)
    ├── index.css             # Base CSS incorporating Tailwind directives and Google Web Fonts
    └── components/           # 13 Independent Modular Component Panels
        ├── LandingView.tsx
        ├── DashboardView.tsx
        ├── LiveTranslatorView.tsx
        ├── LearningCenterView.tsx
        ├── AnalyticsView.tsx
        ├── GestureTrainerView.tsx
        ├── AvatarView.tsx
        ├── VideoCallView.tsx
        ├── EmergencyView.tsx
        ├── SettingsView.tsx
        ├── PricingView.tsx
        ├── DocsView.tsx
        └── DebugView.tsx
```

---

## 🔌 Backend Server API Specifications

The application includes a server-side proxy route to keep secret API keys protected. 

### `POST /api/translate`
Uses Google Gemini-3.5-Flash to correct raw, capital letter tokens string queues into polished conversational phrases.

* **Request Body:**
  ```json
  {
    "signSequence": "HELLO I WANT WATER QUICK"
  }
  ```
* **Success Response (Gemini Enabled):**
  ```json
  {
    "success": true,
    "rawText": "HELLO I WANT WATER QUICK",
    "correctedText": "Hello, I would like to get some water quickly.",
    "confidence": 0.97,
    "source": "gemini-3.5-flash"
  }
  ```
* **Fallback Response (Gemini Disabled/Key Absent):**
  ```json
  {
    "success": true,
    "rawText": "HELLO I WANT WATER QUICK",
    "correctedText": "Hello i want water quick.",
    "confidence": 0.88,
    "source": "local-grammar-model-fallback"
  }
  ```

---

### `POST /api/voice`
Synthesizes written text inputs into realistic regional spoken voice audio streams using **Gnani AI Voice API**, with automatic client-side local SpeechSynthesis fallback.

* **Request Body:**
  ```json
  {
    "text": "Hello, I would like some water please.",
    "language": "en-IN",
    "voice": "female"
  }
  ```
* **Success Response:**
  Binary audio stream payload (`audio/mpeg`, `audio/wav`, or corresponding binary MIME content) or base64 JSON payload automatically decoded and played back.

---

### `GET /api/history`
Retrieves stored in-memory translation records.
* **Response:**
  ```json
  {
    "history": [
      {
        "id": "1",
        "timestamp": "2026-06-27T05:00:00.000Z",
        "rawText": "HELLO WELCOME",
        "correctedText": "Hello, welcome!",
        "confidence": 0.95
      }
    ]
  }
  ```

---

### `POST /api/gestures/save`
Stores user-recorded skeletal coordinates.
* **Request Body:**
  ```json
  {
    "label": "Help",
    "description": "Fist on flat hand lifted upward",
    "landmarksCount": 42,
    "durationMs": 1200
  }
  ```

---

### `GET /api/analytics`
Fetches learning trend datasets for charting views.

---

## ⚙️ Setup and Installation

### 1. Prerequisites
Ensure you have **Node.js (version 18 or above)** and **npm** installed on your workstation.

### 2. Configure Environment Variables
Copy `.env.example` to a new `.env` file in the root directory:
```bash
cp .env.example .env
```
Fill in your Google Gemini API key:
```env
# Port is automatically configured by container rules (default 3000)
PORT=3000

# Get your API key from Google AI Studio: https://aistudio.google.com/
GEMINI_API_KEY=AIzaSyYourActualAPIKeyHere
```
*Note: If `GEMINI_API_KEY` is omitted or empty, the application gracefully operates using an advanced local rule-based ASL sentence corrector, enabling offline testing.*

---

### 3. Install Dependencies
```bash
npm install
```

### 4. Running the Development Server
Launches the full-stack server under hot reloading configuration:
```bash
npm run dev
```
Navigate to **`http://localhost:3000`** in your browser.

---

### 5. Production Compilation and Stand-Alone Build
Compile the client static bundle and pack the Express server into optimized standalone code:
```bash
npm run build
```
The compiled files are created inside the `dist` directory:
- `dist/index.html` & `dist/assets/` (Vite production static bundle)
- `dist/server.cjs` (Fully bundled Node.js server compiled with `esbuild`)

To launch the compiled server in standalone mode:
```bash
npm run start
```

---

## ⚡ Technical Achievements & Latency Optimizations

1. **CDN Script Sequence Controls:** To bypass race conditions when downloading heavy machine learning models, both the `LiveTranslatorView` and the diagnostic `DebugView` incorporate an asynchronous script orchestrator. This loader installs `@mediapipe/camera_utils` and `@mediapipe/hands` in sequence before triggering compilation.
2. **Double WebGL Context Isolation:** Landmarker loops verify canvas rendering dimensions and dispose of inactive frames dynamically, ensuring the browser camera does not trigger memory leaks or freeze UI renders.
3. **Optimized CommonJS Server Bundling:** The production build compiles the server-side TypeScript code using `esbuild` with parameters `--platform=node --format=cjs --packages=external`. This completely avoids file-system read delays and eliminates runtime ESM import collision warnings, accelerating production load times on cloud run containers.
