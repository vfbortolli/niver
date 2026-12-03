"use client";

import { useState, type FormEvent } from "react";
import { prepareRsvp, type Attendance } from "@/lib/rsvp";
import { supabase } from "@/lib/supabase";

export default function RsvpForm() {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance | "">("");
  const [companion, setCompanion] = useState(false);
  const [song, setSong] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (!attendance) {
      setMessage("Selecione uma opção de presença.");
      return;
    }
    if (!supabase) {
      setMessage("As confirmações ainda não estão disponíveis. Tente novamente mais tarde.");
      return;
    }
    let response;
    try {
      response = prepareRsvp({ name, attendance, companion, song });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Confira os dados informados.");
      return;
    }
    setBusy(true);
    try {
      // Perform security check and rate limiting
      const securityCheckRes = await fetch("/api/security-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, song }),
      });

      if (!securityCheckRes.ok) {
        const securityError = await securityCheckRes.json();
        setMessage(securityError.error || "Verificação de segurança falhou. Tente novamente.");
        setBusy(false);
        return;
      }

      // If security check passed, submit the RSVP
      const { error } = await supabase.from("rsvps").insert(response);
      if (error) throw error;
      setSuccess(true);
    } catch (error) {
      console.error("Erro ao registrar confirmação:", error);
      setMessage("Não foi possível registrar sua resposta. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return <div className="form-card success-card" role="status"><span>✳</span><h3>Resposta registrada!</h3><p>Obrigado por fazer parte dessa história.</p><button className="form-reset" onClick={() => { setSuccess(false); setName(""); setAttendance(""); setCompanion(false); setSong(""); }}>Enviar outra resposta →</button></div>;
  }

  return (
    <form className="form-card" onSubmit={submit}>
      <div className="form-heading"><span>CONFIRMAÇÃO DE PRESENÇA</span><span>✳</span></div>
      <label htmlFor="name">Como você se chama?</label>
      <input id="name" name="name" type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder="Seu nome completo" required minLength={2} maxLength={100} />
      <fieldset><legend>Você vem celebrar com a gente?</legend><div className="radio-options">
        {([["sim", "Sim, eu vou!"], ["nao", "Não vou poder"], ["talvez", "Ainda não sei"]] as const).map(([value, label]) => <label className="radio-option" key={value}><input type="radio" name="attendance" value={value} checked={attendance === value} onChange={() => { setAttendance(value); if (value === "nao") setCompanion(false); }} required /><span>{label}</span></label>)}
      </div></fieldset>
      {attendance && attendance !== "nao" && <label className="checkbox-option"><input type="checkbox" checked={companion} onChange={(event) => setCompanion(event.target.checked)} /> Vou levar um acompanhante</label>}
      <label htmlFor="song">Que samba não pode faltar? <span className="optional">OPCIONAL</span></label>
      <input id="song" name="song" type="text" value={song} onChange={(event) => setSong(event.target.value)} maxLength={200} placeholder="Música, artista ou os dois" />
      {message && <p className="form-error" role="alert">{message}</p>}
      <button className="button button-dark form-submit" type="submit" disabled={busy}>{busy ? "Enviando..." : "Enviar minha resposta"} <span>↗</span></button>
      <p className="form-footnote">Suas informações serão usadas para organizar a festa.</p>
    </form>
  );
}
