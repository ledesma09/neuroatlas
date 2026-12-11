from pydantic import BaseModel, Field


class DiseaseExplanation(BaseModel):
    disease_name: str = Field(..., description="Nombre de la enfermedad.")
    where_it_occurs: str = Field(..., description="Lóbulos y estructuras exactas donde se produce.")
    how_it_affects: str = Field(..., description="Cómo afecta el funcionamiento neurológico y clínico.")
    voice_script: str = Field(
        ...,
        description="Guion natural, claro y empático de 3 a 4 oraciones listo para ser leído en voz alta mientras se observa el cerebro 3D.",
    )