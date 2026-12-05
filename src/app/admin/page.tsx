"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import AdminRsvpForm from "@/components/admin-rsvp-form";
import AdminGuests from "@/components/admin-guests";
import AdminExpenses from "@/components/admin-expenses";
import WhatsAppExport from "@/components/whatsapp-export";
import { supabase } from "@/lib/supabase";
import { prepareRsvp, type Attendance, type Rsvp } from "@/lib/rsvp";
import { formatConfirmedForWhatsApp } from "@/lib/whatsapp-export";

const labels: Record<Attendance, string> = { sim: "Sim", nao: "Não", talvez: "Talvez" };

function RsvpRow({ response, onCreated, onUpdated }: {
  response: Rsvp;
  onCreated: (response: Rsvp) => void;
  onUpdated: (response: Rsvp) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState(response.name);
  const [attendance, setAttendance] = useState<Attendance>(response.attendance);
  const [song, setSong] = useState(response.song ?? "");
  const [newName, setNewName] = useState("");
  const [newAttendance, setNewAttendance] = useState<Attendance>(response.attendance);
  const [newSong, setNewSong] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  function startEditing() {
    setName(response.name);
    setAttendance(response.attendance);
    setSong(response.song ?? "");
    setError("");
    setSuccess("");
    setEditing(true);
  }

  function startAdding() {
    setNewName("");
    setNewAttendance(response.attendance);
    setNewSong("");
    setError("");
    setSuccess("");
    setAdding(true);
  }

  async function save() {
    let updated;
    try {
      updated = prepareRsvp({ name, attendance, song });
    } catch (validationError) {
      setError(validationError instanceof Error ? validationError.message : "Confira os dados informados.");
      return;
    }
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { data, error: updateError } = await supabase.from("rsvps")
        .update(updated).eq("id", response.id).select("id, created_at, name, attendance, song").single();
      if (updateError) throw updateError;
      onUpdated(data);
      setEditing(false);
      setSuccess("Salvo.");
    } catch (updateError) {
      console.error("Erro ao atualizar confirmação:", updateError);
      setError("Não foi possível salvar. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function addPerson() {
    let newResponse;
    try {
      newResponse = prepareRsvp({ name: newName, attendance: newAttendance, song: newSong });
    } catch (validationError) {
      setError(validationError instanceof Error ? validationError.message : "Confira os dados informados.");
      return;
    }
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }

    setBusy(true);
    setError("");
    try {
      const { data, error: insertError } = await supabase.from("rsvps")
        .insert(newResponse).select("id, created_at, name, attendance, song").single();
      if (insertError) throw insertError;
      onCreated(data);
      setAdding(false);
      setSuccess("Pessoa adicionada como nova confirmação.");
    } catch (insertError) {
      console.error("Erro ao adicionar confirmação:", insertError);
      setError("Não foi possível adicionar a pessoa. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function cancelEditing() {
    setEditing(false);
    setError("");
  }

  return <>
    <tr>
      <td>{editing
        ? <input className="rsvp-edit-input" aria-label="Nome da confirmação" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} />
        : response.name}</td>
      <td>{editing
        ? <select className="rsvp-edit-input" aria-label="Presença" value={attendance} onChange={(event) => {
          const value = event.target.value;
          if (value === "sim" || value === "nao" || value === "talvez") setAttendance(value);
        }}>
          {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
        : labels[response.attendance]}</td>
      <td>{editing
        ? <input className="rsvp-edit-input" aria-label="Sugestão de samba" value={song} onChange={(event) => setSong(event.target.value)} maxLength={200} />
        : response.song || "—"}</td>
      <td>{new Date(response.created_at).toLocaleString("pt-BR")}</td>
      <td><div className="rsvp-row-actions">
        {editing ? <>
          <button type="button" className="guest-action" onClick={save} disabled={busy}>{busy ? "Salvando..." : "Salvar"}</button>
          <button type="button" className="rsvp-cancel" onClick={cancelEditing} disabled={busy}>Cancelar</button>
        </> : adding ? <span>Nova pessoa abaixo</span> : <>
          <button type="button" className="rsvp-edit" onClick={startEditing}>Editar</button>
          <button type="button" className="rsvp-edit" onClick={startAdding}>Adicionar pessoa</button>
        </>}
        {!adding && error && <span className="form-error" role="alert">{error}</span>}
        {success && <span className="rsvp-success" role="status">{success}</span>}
      </div></td>
    </tr>
    {adding && <tr className="rsvp-add-row">
      <td><input className="rsvp-edit-input" aria-label="Nome da nova pessoa" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder="Nome da pessoa" required minLength={2} maxLength={100} /></td>
      <td><select className="rsvp-edit-input" aria-label="Presença da nova pessoa" value={newAttendance} onChange={(event) => {
        const value = event.target.value;
        if (value === "sim" || value === "nao" || value === "talvez") setNewAttendance(value);
      }}>
        {Object.entries(labels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></td>
      <td><input className="rsvp-edit-input" aria-label="Sugestão de samba da nova pessoa" value={newSong} onChange={(event) => setNewSong(event.target.value)} maxLength={200} placeholder="Opcional" /></td>
      <td>Nova confirmação</td>
      <td><div className="rsvp-row-actions">
        <button type="button" className="guest-action" onClick={addPerson} disabled={busy}>{busy ? "Adicionando..." : "Adicionar"}</button>
        <button type="button" className="rsvp-cancel" onClick={() => { setAdding(false); setError(""); }} disabled={busy}>Cancelar</button>
        {error && <span className="form-error" role="alert">{error}</span>}
      </div></td>
    </tr>}
  </>;
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [email, setEmail] = useState("");
  const [linkSent, setLinkSent] = useState(false);
  const [responses, setResponses] = useState<Rsvp[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const { data: { subscription } } = client.auth.onAuthStateChange((event, nextSession) => {
      setLoading(Boolean(nextSession));
      const callbackFailed = event === "INITIAL_SESSION" && !nextSession &&
        new URLSearchParams(window.location.hash.slice(1)).has("error");
      setError(callbackFailed ? "O link de acesso é inválido ou expirou. Solicite outro." : "");
      if (callbackFailed) window.history.replaceState(null, "", window.location.pathname + window.location.search);
      setResponses([]);
      setSession(nextSession);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!session || !supabase) return;
    const client = supabase;
    const userId = session.user.id;
    let active = true;
    async function loadResponses() {
      try {
        const { data: admin, error: adminError } = await client.from("admin_users").select("user_id").eq("user_id", userId).maybeSingle();
        if (!active) return;
        if (adminError) throw adminError;
        if (!admin) {
          setError("Esta conta não está autorizada a acessar o painel.");
          setLoading(false);
          return;
        }
        const { data, error: queryError } = await client.from("rsvps").select("id, created_at, name, attendance, song").order("created_at", { ascending: false });
        if (!active) return;
        if (queryError) throw queryError;
        setResponses(data ?? []);
        setLoading(false);
      } catch (loadError) {
        const errorMessage = typeof loadError === "object" && loadError !== null && "message" in loadError && typeof loadError.message === "string"
          ? loadError.message
          : String(loadError);
        console.error("Erro ao carregar painel:", errorMessage);
        if (active) {
          setError("Não foi possível carregar o painel. Confira a configuração e tente novamente.");
          setLoading(false);
        }
      }
    }
    void loadResponses();
    return () => { active = false; };
  }, [session]);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setError("");
    setLinkSent(false);
    try {
      const { error: authError } = await supabase.auth.signInWithOtp({
        email,
        options: { emailRedirectTo: `${window.location.origin}/admin`, shouldCreateUser: false },
      });
      if (authError) {
        console.error("Erro ao enviar link de acesso:", authError.message);
        setError("Não foi possível enviar o link. Verifique o e-mail e tente novamente.");
      } else {
        setLinkSent(true);
      }
    } catch (authError) {
      console.error("Erro ao enviar link de acesso:", authError);
      setError("Não foi possível enviar o link. Verifique sua conexão e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function signOut() {
    if (!supabase) return;
    try {
      const { error: signOutError } = await supabase.auth.signOut();
      if (signOutError) throw signOutError;
    } catch (signOutError) {
      console.error("Erro ao sair:", signOutError);
      setError("Não foi possível sair. Tente novamente.");
    }
  }

  if (!supabase) return <main className="admin-shell"><Link href="/">← Voltar ao convite</Link><h1>Área do anfitrião</h1><p role="alert">Configure o Supabase para acessar o painel.</p></main>;
  return <main className="admin-shell">
    <div className="admin-top"><Link href="/">← Voltar ao convite</Link>{session && <button className="form-reset" onClick={signOut}>Sair</button>}</div>
    <p className="eyebrow dark-eyebrow"><span className="eyebrow-dot" /> ÁREA DO ANFITRIÃO</p>
    <h1>Os encontros<br /><em>começam aqui.</em></h1>
    {loading && <p>Carregando...</p>}
    {!loading && !session && <form className="form-card admin-login" onSubmit={signIn}><div className="form-heading"><span>ACESSO RESTRITO</span><span>✳</span></div><label htmlFor="email">E-mail</label><input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" /><button className="button button-dark form-submit" disabled={busy}>{busy ? "Enviando..." : "Enviar link de acesso"} <span>↗</span></button>{linkSent && <p role="status">Confira seu e-mail e clique no link para entrar. Se não encontrá-lo, verifique a pasta de spam.</p>}</form>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {!loading && session && !error && <><div className="admin-summary"><div><strong>{responses.filter((r) => r.attendance === "sim").length}</strong><span>confirmados</span></div><div><strong>{responses.filter((r) => r.attendance === "talvez").length}</strong><span>talvez</span></div><div><strong>{responses.filter((r) => r.attendance === "nao").length}</strong><span>não poderão ir</span></div></div>
      <AdminExpenses />
      <AdminRsvpForm onCreated={(response) => setResponses((current) => [response, ...current])} />
      <AdminGuests responses={responses} />
      <h2>Respostas <span>({responses.length})</span></h2>
      <WhatsAppExport label="confirmados" text={formatConfirmedForWhatsApp(responses)} />
      {responses.length === 0 ? <p>Ainda não há respostas.</p> : <div className="table-scroll"><table><thead><tr><th>Nome</th><th>Presença</th><th>Sugestão de samba</th><th>Recebido em</th><th>Ações</th></tr></thead><tbody>{responses.map((response) => <RsvpRow key={response.id} response={response}
        onCreated={(created) => setResponses((current) => [created, ...current])}
        onUpdated={(updated) => setResponses((current) => current.map((item) => item.id === updated.id ? updated : item))} />)}</tbody></table></div>}
    </>}
  </main>;
}
