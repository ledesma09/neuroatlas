import json
from pathlib import Path
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from app.ai_explainer import generate_brain_narration

load_dotenv()

DATA_PATH = Path(__file__).resolve().parent / "data" / "neuro_diseases.json"

app = FastAPI(title="NeuroAtlas 3D API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def load_diseases() -> list[dict]:
    return json.loads(DATA_PATH.read_text(encoding="utf-8"))


@app.get("/api/diseases")
def list_diseases() -> list[dict]:
    return load_diseases()


@app.post("/api/diseases/{disease_id}/explain")
def explain_disease(disease_id: str) -> dict:
    diseases = load_diseases()
    match = next((d for d in diseases if d["id"] == disease_id), None)
    if not match:
        raise HTTPException(status_code=404, detail="Enfermedad no encontrada.")

    explanation = generate_brain_narration(match)
    return {
        "disease": match,
        "explanation": explanation.model_dump(),
    }