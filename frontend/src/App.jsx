import { useEffect, useMemo, useState } from "react";
import BrainViewer3D from "./components/BrainViewer3D";

const API_URL = "http://127.0.0.1:8000";

const LOBE_NOTES = {
  "Lóbulo Frontal": "Control motor voluntario, funciones ejecutivas, planificación, atención y producción del lenguaje (área de Broca).",
  "Lóbulo Parietal": "Integración somatosensorial, percepción espacial, esquema corporal y procesamiento numérico/lectoescritura.",
  "Lóbulo Temporal": "Consolidación de memoria (hipocampo), procesamiento auditivo, comprensión del lenguaje y regulación emocional (amígdala).",
  "Lóbulo Occipital": "Procesamiento primario y asociativo de la información visual.",
  "Cerebelo": "Coordinación motora fina, equilibrio, tono muscular y aprendizaje motor.",
  "Tronco Encefálico / Ganglios Basales": "Modulación del movimiento (circuitos dopaminérgicos/ganglios basales), vigilia, respiración y pares craneales.",
};

export default function App() {
  const [diseases, setDiseases] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("encyclopedia"); // "encyclopedia" | "atlas3d"
  const [activeDisease, setActiveDisease] = useState(null);
  const [explanation, setExplanation] = useState(null);
  const [selectedLobe, setSelectedLobe] = useState(null);
  const [autoRotate, setAutoRotate] = useState(true);
  const [loading, setLoading] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [error, setError] = useState("");

  function stopVoice() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function startVoice(text) {
    if (!text || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.98;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    async function fetchCatalog() {
      try {
        const res = await fetch(`${API_URL}/api/diseases`);
        const data = await res.json();
        setDiseases(data);
        if (data.length > 0) {
          setActiveDisease(data[0]);
        }
      } catch {
        setError("No se pudo cargar el directorio. Asegúrate de tener el backend en http://127.0.0.1:8000.");
      }
    }
    fetchCatalog();
    return () => stopVoice();
  }, []);

  const filteredDiseases = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return diseases;
    return diseases.filter((d) => {
      const lobes = (d.affected_lobes || []).join(" ").toLowerCase();
      return (
        d.name.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        lobes.includes(q)
      );
    });
  }, [diseases, searchQuery]);

  async function openIn3DWithAI(diseaseItem) {
    stopVoice();
    setActiveDisease(diseaseItem);
    setSelectedLobe(null);
    setViewMode("atlas3d");
    setLoading(true);
    setError("");

    try {
      const res = await fetch(`${API_URL}/api/diseases/${diseaseItem.id}/explain`, {
        method: "POST",
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || "No se pudo obtener la explicación.");
      setDiseaseAndExplanation(data.disease, data.explanation);
    } catch (err) {
      setError(err.message || "Error al consultar la IA.");
      setExplanation({
        disease_name: diseaseItem.name,
        where_it_occurs: (diseaseItem.affected_lobes || []).join(", "),
        how_it_affects: diseaseItem.functional_impact,
        voice_script: `En la ${diseaseItem.name}, las áreas implicadas incluyen ${(diseaseItem.affected_lobes || []).join(", ")}. ${diseaseItem.functional_impact}`,
      });
    } finally {
      setLoading(false);
    }
  }

  function setDiseaseAndExplanation(diseaseObj, expObj) {
    setActiveDisease(diseaseObj);
    setExplanation(expObj);
  }

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", color: "#0f172a", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Barra superior estilo enciclopedia */}
      <header style={{ background: "#ffffff", borderBottom: "1px solid #e2e8f0", padding: "16px 24px" }}>
        <div style={{ maxWidth: "1180px", margin: "0 auto", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "14px" }}>
          <div>
            <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 800, color: "#0f172a" }}>
              Enciclopedia Neurológica &amp; Cerebro 3D
            </h1>
            <p style={{ margin: "2px 0 0", fontSize: "0.88rem", color: "#475569" }}>
              Consulta enfermedades neurológicas y abre el modelo 3D con explicación guiada por IA y voz
            </p>
          </div>

          <div style={{ display: "flex", gap: "10px", alignItems: "center", flexWrap: "wrap" }}>
            <button
              type="button"
              onClick={() => {
                stopVoice();
                setViewMode("encyclopedia");
              }}
              style={{
                padding: "9px 14px",
                borderRadius: "8px",
                border: "1px solid #cbd5e1",
                background: viewMode === "encyclopedia" ? "#0f172a" : "#ffffff",
                color: viewMode === "encyclopedia" ? "#ffffff" : "#0f172a",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Directorio de enfermedades
            </button>

            {activeDisease && (
              <button
                type="button"
                onClick={() => openIn3DWithAI(activeDisease)}
                style={{
                  padding: "9px 15px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#0284c7",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Abrir Cerebro 3D e IA
              </button>
            )}

            {speaking && (
              <button
                type="button"
                onClick={stopVoice}
                style={{
                  padding: "9px 15px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#dc2626",
                  color: "#ffffff",
                  fontWeight: 700,
                  cursor: "pointer",
                }}
              >
                Detener voz IA
              </button>
            )}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: "1180px", margin: "0 auto", padding: "24px" }}>
        {error && (
          <div style={{ marginBottom: "18px", padding: "12px 16px", borderRadius: "10px", background: "#fef2f2", border: "1px solid #fecaca", color: "#991b1b" }}>
            {error}
          </div>
        )}

        {viewMode === "encyclopedia" ? (
          <section>
            {/* Buscador de enfermedades delante */}
            <div style={{ marginBottom: "20px", display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar enfermedad, lóbulo o categoría (ej. Alzheimer, Parkinson, temporal, epilepsia)..."
                style={{
                  flex: "1 1 360px",
                  maxWidth: "560px",
                  padding: "11px 14px",
                  borderRadius: "10px",
                  border: "1px solid #cbd5e1",
                  background: "#ffffff",
                  fontSize: "0.95rem",
                  color: "#0f172a",
                }}
              />
              <span style={{ fontSize: "0.88rem", color: "#475569" }}>
                Mostrando {filteredDiseases.length} de {diseases.length} enfermedades
              </span>
            </div>

            {/* Tarjetas de la enciclopedia */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(320px, 1fr))", gap: "18px" }}>
              {filteredDiseases.map((item) => (
                <article
                  key={item.id}
                  style={{
                    background: "#ffffff",
                    border: "1px solid #e2e8f0",
                    borderRadius: "14px",
                    padding: "18px",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    gap: "14px",
                  }}
                >
                  <div>
                    <div style={{ fontSize: "0.78rem", fontWeight: 700, color: "#0284c7", textTransform: "uppercase" }}>
                      {item.category}
                    </div>
                    <h2 style={{ margin: "4px 0 8px", fontSize: "1.15rem", color: "#0f172a" }}>
                      {item.name}
                    </h2>
                    <p style={{ margin: "0 0 10px", fontSize: "0.9rem", lineHeight: 1.5, color: "#334155" }}>
                      {item.pathophysiology}
                    </p>
                    <div style={{ fontSize: "0.83rem", color: "#475569" }}>
                      <strong>Regiones / lóbulos:</strong> {(item.affected_lobes || []).join(" · ")}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openIn3DWithAI(item)}
                    style={{
                      width: "100%",
                      padding: "10px 14px",
                      borderRadius: "9px",
                      border: "1px solid #0284c7",
                      background: "#f0f9ff",
                      color: "#0369a1",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Ver en Cerebro 3D y explicar con IA
                  </button>
                </article>
              ))}
            </div>
          </section>
        ) : (
          /* Vista ampliada: Cerebro 3D + Explicación IA + Voz */
          <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.15fr) minmax(0, 1fr)", gap: "22px", alignItems: "start" }}>
            <div style={{ minWidth: 0, background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "8px", marginBottom: "12px" }}>
                <h2 style={{ margin: 0, fontSize: "1.1rem" }}>
                  Modelo 3D: {activeDisease?.name}
                </h2>
                <button
                  type="button"
                  onClick={() => setAutoRotate((prev) => !prev)}
                  style={{
                    padding: "6px 12px",
                    borderRadius: "8px",
                    border: "1px solid #cbd5e1",
                    background: "#f8fafc",
                    color: "#0f172a",
                    fontSize: "0.82rem",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  {autoRotate ? "Pausar rotación" : "Reanudar rotación"}
                </button>
              </div>

              <BrainViewer3D
                disease={activeDisease}
                selectedLobe={selectedLobe}
                onSelectLobe={(lobe) => setSelectedLobe(lobe)}
                autoRotate={autoRotate}
              />

              {/* Selector rápido de lóbulos para explorar cómo afecta cada uno */}
              <div style={{ marginTop: "14px" }}>
                <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#475569", marginBottom: "8px" }}>
                  Explorar lóbulos y estructuras en el modelo 3D:
                </div>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "6px" }}>
                  {Object.keys(LOBE_NOTES).map((lobe) => (
                    <button
                      key={lobe}
                      type="button"
                      onClick={() => setSelectedLobe(lobe)}
                      style={{
                        padding: "6px 10px",
                        borderRadius: "999px",
                        border: selectedLobe === lobe ? "1px solid #0284c7" : "1px solid #cbd5e1",
                        background: selectedLobe === lobe ? "#e0f2fe" : "#ffffff",
                        color: "#0f172a",
                        fontSize: "0.8rem",
                        fontWeight: 600,
                        cursor: "pointer",
                      }}
                    >
                      {lobe}
                    </button>
                  ))}
                </div>

                {selectedLobe && (
                  <div style={{ marginTop: "10px", padding: "12px", borderRadius: "10px", background: "#f8fafc", border: "1px solid #e2e8f0", fontSize: "0.88rem", lineHeight: 1.5 }}>
                    <strong>{selectedLobe}:</strong> {LOBE_NOTES[selectedLobe]}
                  </div>
                )}
              </div>
            </div>

            {/* Panel de explicación IA y control de voz */}
            <div style={{ minWidth: 0, background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "14px", padding: "20px", display: "flex", flexDirection: "column", gap: "14px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
                <h2 style={{ margin: 0, fontSize: "1.15rem" }}>
                  {loading ? "Consultando explicación con IA..." : explanation?.disease_name || activeDisease?.name}
                </h2>

                <div style={{ display: "flex", gap: "8px" }}>
                  <button
                    type="button"
                    onClick={() => startVoice(explanation?.voice_script)}
                    disabled={loading || !explanation?.voice_script || speaking}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "8px",
                      border: "none",
                      background: speaking ? "#94a3b8" : "#0284c7",
                      color: "#ffffff",
                      fontWeight: 700,
                      cursor: speaking ? "default" : "pointer",
                    }}
                  >
                    {speaking ? "Hablando..." : "Escuchar narración"}
                  </button>

                  <button
                    type="button"
                    onClick={stopVoice}
                    style={{
                      padding: "8px 14px",
                      borderRadius: "8px",
                      border: "1px solid #dc2626",
                      background: "#fef2f2",
                      color: "#b91c1c",
                      fontWeight: 700,
                      cursor: "pointer",
                    }}
                  >
                    Detener voz
                  </button>
                </div>
              </div>

              {explanation && (
                <>
                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px" }}>
                    <h3 style={{ margin: "0 0 6px", fontSize: "0.9rem", color: "#0369a1" }}>
                      Dónde se produce y qué lóbulos se afectan
                    </h3>
                    <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.55, color: "#1e293b", overflowWrap: "anywhere" }}>
                      {explanation.where_it_occurs}
                    </p>
                  </div>

                  <div style={{ background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "10px", padding: "14px" }}>
                    <h3 style={{ margin: "0 0 6px", fontSize: "0.9rem", color: "#4338ca" }}>
                      Cómo afecta el funcionamiento
                    </h3>
                    <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.55, color: "#1e293b", overflowWrap: "anywhere" }}>
                      {explanation.how_it_affects}
                    </p>
                  </div>

                  <div style={{ background: "#f1f5f9", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "14px" }}>
                    <div style={{ fontSize: "0.8rem", fontWeight: 700, color: "#475569", marginBottom: "4px" }}>
                      Guion de narración
                    </div>
                    <p style={{ margin: 0, fontSize: "0.92rem", lineHeight: 1.55, color: "#0f172a", overflowWrap: "anywhere" }}>
                      {explanation.voice_script}
                    </p>
                  </div>
                </>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}