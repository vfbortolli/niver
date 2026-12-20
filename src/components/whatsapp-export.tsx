"use client";

import { useEffect, useState } from "react";

export default function WhatsAppExport({ label, text }: { label: string; text: string }) {
  const [message, setMessage] = useState("");
  const [showText, setShowText] = useState(false);

  useEffect(() => {
    if (!message || showText) return;
    const timer = window.setTimeout(() => setMessage(""), 3500);
    return () => window.clearTimeout(timer);
  }, [message, showText]);

  async function copy() {
    setMessage("");
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Copiado ✓ É só colar no WhatsApp.");
    } catch (error) {
      console.error("Erro ao copiar lista:", error);
      setShowText(true);
      setMessage("Não foi possível copiar automaticamente. Selecione e copie o texto abaixo.");
    }
  }

  return <div className="whatsapp-export">
    <button className="whatsapp-button" type="button" onClick={copy}>Copiar {label} p/ WhatsApp</button>
    <details open={showText} onToggle={(event) => setShowText(event.currentTarget.open)}>
      <summary>Ver texto</summary>
      <textarea aria-label={`Texto da lista de ${label}`} readOnly value={text} onFocus={(event) => event.currentTarget.select()} rows={8} />
    </details>
    {message && <p role="status">{message}</p>}
  </div>;
}
