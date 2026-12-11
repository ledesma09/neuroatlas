# NeuroAtlas 3D — Enciclopedia Neurológica & Visor Interactivo con IA

Enciclopedia web de enfermedades neurológicas y neurodegenerativas con buscador en tiempo real, exploración anatómica por lóbulos y regiones, explicación estructurada generada con **Google GenAI (Gemini)** y **narración por voz** con control para detenerla en cualquier momento, integrada con un visor 3D embebido de referencia.

## Características principales

- **Catálogo de 44 enfermedades neurológicas y neurodegenerativas (`backend/app/data/neuro_diseases.json`):** Incluye patologías neurodegenerativas, vasculares, epilépticas, neuro-oncológicas, autoinmunes, infecciosas, metabólicas y neurocutáneas, con lóbulos/estructuras afectadas, fisiopatología e impacto funcional.
- **Buscador instantáneo y vista enciclopédica (`frontend/src/App.jsx`):** Filtra por nombre, categoría o lóbulo/estructura afectada antes de pasar a la vista ampliada.
- **Explicación estructurada con IA y control de voz (`backend/app/ai_explainer.py`, `backend/app/schemas.py`, `backend/app/main.py`):** Genera una explicación clara (*Dónde se produce y qué lóbulos se afectan* y *Cómo afecta el funcionamiento*) junto con un guion narrado, reproducible bajo demanda con `Escuchar narración` y cancelable al instante con `Detener voz`.
- **Visor anatómico 3D (`frontend/src/components/BrainViewer3D.jsx`):** Integra modelos anatómicos de referencia vía oEmbed de Sketchfab junto con la inspección por lóbulos y patología.

## Estructura del proyecto

```text
neuroatlas_3d/
├── backend/
│   ├── app/
│   │   ├── data/
│   │   │   └── neuro_diseases.json
│   │   ├── ai_explainer.py
│   │   ├── main.py
│   │   └── schemas.py
│   ├── .env.example
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   └── BrainViewer3D.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── index.html
│   └── package.json
├── .gitignore
└── README.md


Ejecución local
1. Backend (FastAPI)
PowerShell
cd backend
python -m venv ..\.venv
..\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
(Opcional) Crea backend/.env a partir de backend/.env.example con tu GEMINI_API_KEY. Luego arranca el servidor:

PowerShell
python -m uvicorn app.main:app --reload --port 8000
2. Frontend (React + Vite)
En otra terminal:

PowerShell
cd frontend
npm install
npm run dev
Abre http://localhost:5173.

Nota de uso académico
Herramienta educativa y de apoyo a la consulta neuroanatómica; no sustituye el juicio clínico ni el diagnóstico médico profesional.