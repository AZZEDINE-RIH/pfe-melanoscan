import axios from "axios";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

/** Build absolute URL for backend-served uploads (images, gradcam, reports). */
export function assetUrl(relativePath) {
  if (!relativePath) return null;
  if (relativePath.startsWith("http")) return relativePath;
  const path = relativePath.startsWith("/") ? relativePath : `/${relativePath}`;
  return `${API_BASE_URL}${path}`;
}

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 120000,
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem("ACCESS_TOKEN");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("ACCESS_TOKEN");
      localStorage.removeItem("USER_DATA");
    }
    return Promise.reject(error);
  }
);

export async function fetchHealth() {
  const { data } = await client.get("/api/health");
  return data;
}

/** Legacy route — inference only, no DB save. */
export async function predictLesion(formData) {
  const { data } = await client.post("/api/predict", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

/**
 * Authenticated diagnostic — runs inference, saves Analysis + PDF to MySQL.
 * FormData fields: file, age, sex, lesion_localization
 */
export async function submitDiagnostic(formData) {
  const { data } = await client.post("/api/diagnostics", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export async function fetchDiagnosticHistory() {
  const { data } = await client.get("/api/diagnostics");
  return data;
}

export async function downloadReport(payload) {
  const { data } = await client.post("/api/report", payload, {
    responseType: "blob",
  });
  return data;
}

export async function fetchArticles(params = {}) {
  const { data } = await client.get("/api/articles", { params });
  return data;
}

export async function sendChatMessage({
  message,
  analysisId = null,
  detectedClass = "nv",
  history = [],
  mode = "chat",
}) {
  const { data } = await client.post("/api/chat", {
    message,
    analysis_id: analysisId ?? undefined,
    detected_class: detectedClass,
    history,
    mode,
  });
  return data;
}

/** Normalize FastAPI error detail (string, auth object, or OOD object) into a user message. */
export function parseApiError(err) {
  const status = err.response?.status;
  const detail = err.response?.data?.detail;
  const topLevelMessage = err.response?.data?.message;

  if (status === 401) {
    return typeof detail === "object" && detail?.message
      ? detail.message
      : topLevelMessage || "Session expirée. Veuillez vous reconnecter.";
  }

  if (typeof detail === "object" && detail?.status === "rejected") {
    return `${detail.message} (confiance : ${detail.confidence}%, seuil requis : ${detail.threshold}%)`;
  }

  if (typeof detail === "object" && detail?.message) {
    return detail.message;
  }

  if (typeof detail === "string") {
    return detail;
  }

  return (
    topLevelMessage ||
    "Erreur lors de la communication avec le serveur backend."
  );
}

export default client;
