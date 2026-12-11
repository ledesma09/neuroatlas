import { useEffect, useState } from "react";

const DEFAULT_SKETCHFAB_URL =
  "https://sketchfab.com/3d-models/brain-c51b432b0b5046c1b4268061b9214feb";

export default function BrainViewer3D({ disease, selectedLobe }) {
  const [embedHtml, setEmbedHtml] = useState("");
  const [loadingEmbed, setLoadingEmbed] = useState(true);
  const [embedError, setEmbedError] = useState("");

  const modelUrl = disease?.sketchfab_url || DEFAULT_SKETCHFAB_URL;

  useEffect(() => {
    let active = true;

    async function fetchSketchfabEmbed() {
      setLoadingEmbed(true);
      setEmbedError("");
      try {
        const endpoint = `https://sketchfab.com/oembed?url=${encodeURIComponent(modelUrl)}`;
        const res = await fetch(endpoint);
        if (!res.ok) {
          throw new Error("No se pudo obtener el visor embebido de Sketchfab.");
        }
        const data = await res.json();
        if (active && data?.html) {
          setEmbedHtml(data.html);
        }
      } catch (err) {
        if (active) {
          setEmbedError(err.message || "Error al cargar el modelo 3D.");
        }
      } finally {
        if (active) {
          setLoadingEmbed(false);
        }
      }
    }

    fetchSketchfabEmbed();
    return () => {
      active = false;
    };
  }, [modelUrl]);

  return (
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #e2e8f0",
        borderRadius: "14px",
        padding: "16px",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "8px",
          marginBottom: "10px",
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: "1rem", color: "#0f172a" }}>
            Modelo 3D de Referencia (Sketchfab)
          </h3>
          <p style={{ margin: "2px 0 0", fontSize: "0.82rem", color: "#64748b" }}>
            Enfermedad: <strong>{disease?.name || "Selección activa"}</strong>
            {selectedLobe ? ` · Región enfocada: ${selectedLobe}` : ""}
          </p>
        </div>
      </div>

      {loadingEmbed && (
        <div style={{ padding: "36px", textAlign: "center", color: "#475569" }}>
          Cargando modelo 3D...
        </div>
      )}

      {embedError && (
        <div
          style={{
            padding: "14px",
            borderRadius: "10px",
            background: "#fef2f2",
            color: "#991b1b",
            fontSize: "0.9rem",
          }}
        >
          {embedError}
        </div>
      )}

      {!loadingEmbed && !embedError && embedHtml && (
        <div
          style={{ width: "100%", borderRadius: "12px", overflow: "hidden" }}
          dangerouslySetInnerHTML={{ __html: embedHtml }}
        />
      )}
    </div>
  );
}