# NeuroAtlas 3D — Neurological Encyclopedia & AI Interactive Viewer

[![Python](https://img.shields.io/badge/Python-3.10%2B-3776AB?logo=python&logoColor=white)](https://www.python.org/)
[![FastAPI](https://img.shields.io/badge/API-FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![React](https://img.shields.io/badge/Frontend-React%20%2B%20Vite-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Google GenAI](https://img.shields.io/badge/AI-Google%20GenAI%20SDK-4285F4?logo=google&logoColor=white)](https://ai.google.dev/)
[![Sketchfab](https://img.shields.io/badge/3D%20Viewer-Sketchfab%20oEmbed-1CAAD9)](https://sketchfab.com/)

## Overview

**NeuroAtlas 3D** is an interactive web encyclopedia of neurological and neurodegenerative conditions designed for neuroanatomy exploration and medical education. It combines a searchable 44-condition directory, lobe-level anatomical mapping, structured AI explanations powered by **Google GenAI (Gemini)**, on-demand voice narration with explicit playback controls, and an embedded 3D reference brain viewer.

## Key Features

- **44-Condition Neurological Catalog (`backend/app/data/neuro_diseases.json`):** Covers neurodegenerative, cerebrovascular, epileptic, neuro-oncological, autoimmune/demyelinating, infectious, metabolic, neuromuscular, and neurocutaneous disorders, including affected lobes/structures, pathophysiology, and functional impact.
- **Instant Search & Encyclopedia View (`frontend/src/App.jsx`):** Filter conditions in real time by disease name, clinical category, or affected brain region before opening the expanded interactive view.
- **Structured AI Explanations & Voice Narration (`backend/app/ai_explainer.py`, `backend/app/schemas.py`, `backend/app/main.py`):** Uses Gemini with strict Pydantic validation (`DiseaseExplanation`) to generate structured anatomical summaries (*Where it occurs & affected lobes* and *How it affects function*) alongside a natural voice script playable via the Web Speech API (`Escuchar narración` / `Detener voz`).
- **3D Reference Brain Viewer (`frontend/src/components/BrainViewer3D.jsx`):** Integrates interactive anatomical 3D brain models via Sketchfab oEmbed alongside regional lobe exploration.

## Project Structure

```text
neuroatlas_3d/
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   └── neuro_diseases.json   # 44 neurological & neurodegenerative conditions
│   │   ├── ai_explainer.py           # Gemini structured explanation generator
│   │   ├── main.py                   # FastAPI REST endpoints (/api/diseases, /explain)
│   │   └── schemas.py                # Pydantic response schemas
│   ├── .env.example                  # Environment variable template
│   └── requirements.txt              # Python dependencies
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── BrainViewer3D.jsx     # Sketchfab oEmbed 3D brain viewer
│   │   ├── App.jsx                   # Searchable encyclopedia, lobe selector, AI & voice UI
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md

Getting Started
1. Clone the Repository
Bash
git clone [https://github.com/ledesma09/neuroatlas.git](https://github.com/ledesma09/neuroatlas.git)
cd neuroatlas
2. Backend Setup (FastAPI)
Windows (PowerShell):

PowerShell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
macOS / Linux:

Bash
cd backend
python3 -m venv ../.venv
source ../.venv/bin/activate
python -m pip install -r requirements.txt
(Optional) Create backend/.env from backend/.env.example and add your Gemini API key:

Fragmento de código
GEMINI_API_KEY=your_gemini_api_key_here
Start the FastAPI server:

PowerShell
python -m uvicorn app.main:app --reload --port 8000
3. Frontend Setup (React + Vite)
In a separate terminal:

PowerShell
cd frontend
npm install
npm run dev
Open http://localhost:5173 in your browser.

Educational Disclaimer
This software is intended solely for educational and neuroanatomical reference purposes and does not constitute medical advice, clinical decision support, or diagnostic guidance.