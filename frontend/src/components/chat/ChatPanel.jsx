import { useEffect, useRef, useState } from "react";
import { sendChatMessage, parseApiError } from "../../services/api";
import { Card, CardHeader } from "../common/UI";
import { Icons } from "../common/Icons";
import ChatMessage from "./ChatMessage";

const GENERAL_WELCOME = {
  id: "welcome",
  sender: "bot",
  text: "Bienvenue dans l'assistant clinique MelanoScan. Effectuez une analyse ou ouvrez une analyse depuis l'historique pour un conseil personnalisé.",
  timestamp: new Date().toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  }),
};

export default function ChatPanel({
  analysisId = null,
  analysisContext = null,
  detectedClass,
  lastResult,
}) {
  const [messages, setMessages] = useState([GENERAL_WELCOME]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef(null);
  const lastContextKey = useRef(null);
  // Ref pour tracker la dernière analyse pour laquelle une explication a été auto-générée
  // Cela prévient les explications doublées si le composant se re-rend
  const lastExplainedAnalysisId = useRef(null);

  const activeAnalysisId = analysisId ?? lastResult?.id ?? null;
  const activeClass =
    analysisContext?.predicted_class ??
    lastResult?.predicted_class ??
    detectedClass ??
    null;
  const activeLabel =
    analysisContext?.predicted_class ?? lastResult?.predicted_class ?? null;

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, sending]);

  // useEffect 1: Gérer le chargement du contexte et afficher un message de contexte
  useEffect(() => {
    const key = activeAnalysisId ? `analysis-${activeAnalysisId}` : "general";
    if (lastContextKey.current === key) return;
    lastContextKey.current = key;

    if (activeAnalysisId && activeLabel) {
      setMessages([
        {
          id: `ctx-${activeAnalysisId}`,
          sender: "bot",
          text: `Contexte chargé pour l'analyse #${activeAnalysisId} (${String(
            activeLabel
          ).toUpperCase()}). Génération de l'explication clinique…`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } else if (lastResult?.predicted_class) {
      setMessages((prev) => [
        ...prev,
        {
          id: `diag-${Date.now()}`,
          sender: "bot",
          text: `Analyse réussie. Classe prédite : ${lastResult.predicted_class.toUpperCase()} — ${
            lastResult.predicted_fullname
          } (confiance : ${lastResult.confidence}%).`,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    }
  }, [activeAnalysisId, activeLabel, lastResult]);

  // useEffect 2: Déclencher automatiquement l'explication clinique quand une nouvelle analyse arrive
  // (mode="explanation" dans le backend — génère un prompt structuré et personnalisé)
  useEffect(() => {
    if (!activeAnalysisId) return;

    // Vérifier si c'est une nouvelle analyse (pas encore expliquée)
    if (activeAnalysisId === lastExplainedAnalysisId.current) return;

    // Marquer que nous allons expliquer cette analyse
    lastExplainedAnalysisId.current = activeAnalysisId;

    // Fonction IIFE asynchrone pour déclencher l'explication
    (async () => {
      setSending(true);
      try {
        // Appeler sendChatMessage avec mode="explanation"
        // Le backend ignorera le paramètre 'message' et génèrera automatiquement
        // un prompt structuré basé sur les données de l'analyse
        const data = await sendChatMessage({
          message: "", // ignoré en mode "explanation"
          analysisId: activeAnalysisId,
          detectedClass: activeClass || "nv",
          history: [], // Pas d'historique pour l'explication initiale
          mode: "explanation", // ← Nouveau paramètre pour déclencher le mode explication
        });

        const ts = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        // Ajouter la réponse d'explication aux messages
        setMessages((prev) => [
          ...prev,
          {
            id: `bot-${Date.now()}`,
            sender: "bot",
            text: data.reply ?? data.answer,
            timestamp: ts,
          },
        ]);
      } catch (err) {
        const ts = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
        });
        // En cas d'erreur, afficher un message d'erreur
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            sender: "bot",
            text:
              parseApiError(err) ||
              "Impossible de générer l'explication clinique. Veuillez réessayer.",
            timestamp: ts,
          },
        ]);
      } finally {
        setSending(false);
      }
    })();
  }, [activeAnalysisId, activeClass]);

  const buildHistory = () =>
    messages
      .filter((m) => m.sender === "user" || m.sender === "bot")
      .slice(-8)
      .map((m) => ({
        role: m.sender === "user" ? "user" : "assistant",
        content: m.text,
      }));

  const handleSend = async (e) => {
    e.preventDefault();
    if (!input.trim() || sending) return;
    const text = input.trim();
    const ts = new Date().toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
    setMessages((prev) => [
      ...prev,
      { id: `user-${Date.now()}`, sender: "user", text, timestamp: ts },
    ]);
    setInput("");
    setSending(true);
    try {
      // Mode conversation normal (pas mode="explanation")
      const data = await sendChatMessage({
        message: text,
        analysisId: activeAnalysisId,
        detectedClass: activeClass || "nv",
        history: buildHistory(),
        mode: "chat", // Mode normal pour les messages utilisateur
      });
      setMessages((prev) => [
        ...prev,
        {
          id: `bot-${Date.now()}`,
          sender: "bot",
          text: data.reply ?? data.answer,
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          sender: "bot",
          text:
            parseApiError(err) ||
            "Désolé, je ne parviens pas à contacter le service d'aide clinique actuellement.",
          timestamp: new Date().toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <Card style={{ display: "flex", flexDirection: "column", minHeight: 360 }}>
      <CardHeader
        icon={
          <svg
            width={16}
            height={16}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {Icons.Chat}
          </svg>
        }
        title="Assistant Clinique"
        sub={
          activeAnalysisId && activeLabel
            ? `Analyse #${activeAnalysisId} · ${String(
                activeLabel
              ).toUpperCase()}`
            : "Mode general — dermatologie"
        }
      />

      {activeAnalysisId && activeLabel && (
        <div
          style={{
            margin: "0 20px 12px",
            padding: "10px 14px",
            borderRadius: 10,
            background: "var(--teal-50)",
            border: "1px solid var(--teal-100)",
            fontSize: 11,
            color: "var(--teal-600)",
            fontWeight: 600,
          }}
        >
          Assistant en revue de l&apos;analyse #{activeAnalysisId} (
          {String(activeLabel).toUpperCase()})
          {analysisContext?.confidence != null &&
            ` — ${analysisContext.confidence}% confiance`}
        </div>
      )}

      <div
        className="ms-chat-scroll"
        style={{
          flex: 1,
          overflowY: "auto",
          padding: "16px 20px",
          display: "flex",
          flexDirection: "column",
          gap: 14,
          maxHeight: 320,
          minHeight: 200,
        }}
      >
        {messages.map((msg) => (
          <ChatMessage key={msg.id} msg={msg} />
        ))}
        {sending && (
          <div style={{ display: "flex", gap: 5, padding: "10px 14px" }}>
            {[0, 150, 300].map((delay) => (
              <div
                key={delay}
                style={{
                  width: 7,
                  height: 7,
                  borderRadius: "50%",
                  background: "var(--slate-300)",
                  animation: `ms-bounce .9s ${delay}ms infinite`,
                }}
              />
            ))}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <form
        onSubmit={handleSend}
        style={{
          padding: "14px 20px",
          borderTop: "1px solid var(--slate-100)",
          display: "flex",
          gap: 8,
        }}
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Posez une question clinique…"
          disabled={sending}
          style={{
            flex: 1,
            padding: "9px 14px",
            borderRadius: 10,
            border: "1.5px solid var(--slate-200)",
            background: "var(--slate-50)",
            fontFamily: "var(--font-sans)",
            fontSize: 12,
            outline: "none",
          }}
        />
        <button
          type="submit"
          disabled={!input.trim() || sending}
          style={{
            width: 38,
            height: 38,
            borderRadius: 10,
            border: "none",
            background: "var(--navy-900)",
            color: "white",
            cursor: !input.trim() || sending ? "not-allowed" : "pointer",
            opacity: !input.trim() || sending ? 0.4 : 1,
          }}
        >
          <svg
            width={15}
            height={15}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
          >
            {Icons.Send}
          </svg>
        </button>
      </form>
    </Card>
  );
}
