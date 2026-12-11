import os
from google import genai
from google.genai import types
from app.schemas import DiseaseExplanation

SYSTEM_PROMPT = (
    "Eres un neuroeducador y médico especialista que explica enfermedades neurológicas "
    "mientras el usuario explora un modelo anatómico del cerebro en 3D. "
    "Básate estrictamente en la ficha anatómica provista. Sé claro, riguroso y didáctico."
)


def generate_brain_narration(disease: dict) -> DiseaseExplanation:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return DiseaseExplanation(
            disease_name=disease["name"],
            where_it_occurs=", ".join(disease["affected_lobes"]),
            how_it_affects=disease["functional_impact"],
            voice_script=(
                f"En la {disease['name']}, la alteración principal ocurre en {', '.join(disease['affected_lobes'])}. "
                f"{disease['pathophysiology']} Esto se traduce en {disease['functional_impact'].lower()}"
            ),
        )

    client = genai.Client(api_key=api_key)
    prompt = (
        f"Enfermedad: {disease['name']}\n"
        f"Lóbulos/estructuras afectadas: {', '.join(disease['affected_lobes'])}\n"
        f"Fisiopatología: {disease['pathophysiology']}\n"
        f"Impacto funcional: {disease['functional_impact']}\n"
        "Genera la explicación anatómica y el guion narrado para el visor cerebral 3D."
    )

    response = client.models.generate_content(
        model="gemini-3.5-flash-lite",
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_PROMPT,
            response_mime_type="application/json",
            response_schema=DiseaseExplanation,
        ),
    )

    if response.parsed is not None:
        return response.parsed

    return DiseaseExplanation(
        disease_name=disease["name"],
        where_it_occurs=", ".join(disease["affected_lobes"]),
        how_it_affects=disease["functional_impact"],
        voice_script=(response.text or "").strip(),
    )