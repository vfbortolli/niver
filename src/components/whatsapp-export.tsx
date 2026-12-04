"use client";

import { useState } from "react";

export default function WhatsAppExport({ label, text }: { label: string; text: string }) {
  const [message, setMessage] = useState("");
  const [showText, setShowText] = useState(false);

  async function copy() {
    setMessage("");
    try {
      await navigator.clipboard.writeText(text);
      setMessage("Lista copiada. Agora é só colar no WhatsApp.");
    } catch (error) {
      console.error("Erro ao copiar lista:", error);
      setShowText(true);
      setMessage("Não foi possível copiar automaticamente. Selecione e copie o texto abaixo.");
    }
  }

  return <div className="whatsapp-export">
    <button className="guest-action" type="button" onClick={copy}>Copiar {label} para WhatsApp</button>
    <details open={showText} onToggle={(event) => setShowText(event.currentTarget.open)}>
      <summary>Ver texto para copiar</summary>
      <textarea aria-label={`Texto da lista de ${label}`} readOnly value={text} onFocus={(event) => event.currentTarget.select()} rows={8} />
    </details>
    {message && <p role="status">{message}</p>}
  </div>;
}
