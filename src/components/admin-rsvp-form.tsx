"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { prepareRsvp, type Attendance, type Rsvp } from "@/lib/rsvp";
import { validateRsvpSecurity } from "@/lib/security";
import { supabase } from "@/lib/supabase";

export default function AdminRsvpForm({ onCreated }: { onCreated: (response: Rsvp) => void }) {
  const [name, setName] = useState("");
  const [attendance, setAttendance] = useState<Attendance | "">("");
  const [song, setSong] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState("");
  const [busy, setBusy] = useState(false);
  const nameInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!success) return;
    const timer = window.setTimeout(() => setSuccess(""), 3500);
    return () => window.clearTimeout(timer);
  }, [success]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setSuccess("");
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
      response = prepareRsvp({ name, attendance, song });
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Confira os dados informados.");
      return;
    }

    const validation = validateRsvpSecurity({ name: response.name, song: response.song ?? "" });
    if (validation.spamScore > 0.5 && !validation.isValid) {
      setMessage(validation.errors[0] || "Confira os dados informados.");
      return;
    }

    setBusy(true);
    try {
      const { data, error } = await supabase.from("rsvps").insert(response)
        .select("id, created_at, name, attendance, song").single();
      if (error) throw error;
      onCreated(data);
      setName("");
      setAttendance("");
      setSong("");
      setSuccess(`${data.name} cadastrado(a) ✓`);
      nameInput.current?.focus();
    } catch (error) {
      console.error("Erro ao cadastrar resposta:", error);
      setMessage("Não foi possível cadastrar a resposta. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <form className="form-card admin-rsvp-form" onSubmit={submit}>
    <div className="form-heading"><span>CADASTRAR RESPOSTA</span><span>✳</span></div>
    <label htmlFor="guest-name">Nome da pessoa</label>
    <input id="guest-name" ref={nameInput} autoFocus type="text" value={name} onChange={(event) => setName(event.target.value)} placeholder="Nome completo" required minLength={2} maxLength={100} />
    <fieldset><legend>Presença</legend><div className="radio-options">
      {([["sim", "Sim"], ["nao", "Não"], ["talvez", "Talvez"]] as const).map(([value, label]) => <label className="radio-option" key={value}><input type="radio" name="guest-attendance" value={value} checked={attendance === value} onChange={() => setAttendance(value)} required /><span>{label}</span></label>)}
    </div></fieldset>
    <label htmlFor="guest-song">Sugestão de samba <span className="optional">OPCIONAL</span></label>
    <input id="guest-song" type="text" value={song} onChange={(event) => setSong(event.target.value)} maxLength={200} placeholder="Música, artista ou os dois" />
    {message && <p className="form-error" role="alert">{message}</p>}
    {success && <p className="form-success" role="status">{success}</p>}
    <button className="button button-dark form-submit" type="submit" disabled={busy}>{busy ? "Cadastrando..." : "Cadastrar pessoa"} <span>↗</span></button>
  </form>;
}
