"use client";

import { useEffect, useState, useSyncExternalStore, type FormEvent, type KeyboardEvent } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import AdminRsvpForm from "@/components/admin-rsvp-form";
import AdminGuests from "@/components/admin-guests";
import AdminExpenses from "@/components/admin-expenses";
import WhatsAppExport from "@/components/whatsapp-export";
import { supabase } from "@/lib/supabase";
import { normalizeName } from "@/lib/guests";
import { prepareRsvp, type Attendance, type Rsvp } from "@/lib/rsvp";
import { formatConfirmedForWhatsApp } from "@/lib/whatsapp-export";

const labels: Record<Attendance, string> = { sim: "Sim", nao: "Não", talvez: "Talvez" };
const tabs = [
  { id: "respostas", label: "Respostas" },
  { id: "convidados", label: "Convidados" },
  { id: "custos", label: "Custos" },
] as const;
type TabId = (typeof tabs)[number]["id"];
type Filter = Attendance | "todas";

function subscribeToHash(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function useTimedMessage() {
  const [message, setMessage] = useState("");
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(() => setMessage(""), 3500);
    return () => window.clearTimeout(timer);
  }, [message]);
  return [message, setMessage] as const;
}

function AttendanceBadge({ value }: { value: Attendance }) {
  return <span className={`attendance-badge attendance-${value}`}>{labels[value]}</span>;
}

function AttendanceSelect({ value, onChange, label }: { value: Attendance; onChange: (value: Attendance) => void; label: string }) {
  return <select className="rsvp-edit-input" aria-label={label} value={value} onChange={(event) => {
    const next = event.target.value;
    if (next === "sim" || next === "nao" || next === "talvez") onChange(next);
  }}>
    {Object.entries(labels).map(([key, text]) => <option key={key} value={key}>{text}</option>)}
  </select>;
}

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
  const [success, setSuccess] = useTimedMessage();

  function startEditing() {
    setName(response.name);
    setAttendance(response.attendance);
    setSong(response.song ?? "");
    setError("");
    setSuccess("");
    setAdding(false);
    setEditing(true);
  }

  function startAdding() {
    setNewName("");
    setNewAttendance(response.attendance);
    setNewSong("");
    setError("");
    setSuccess("");
    setEditing(false);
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
      setSuccess("Salvo ✓");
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
      setSuccess("Acompanhante adicionado ✓");
    } catch (insertError) {
      console.error("Erro ao adicionar confirmação:", insertError);
      setError("Não foi possível adicionar a pessoa. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function cancel() {
    setEditing(false);
    setAdding(false);
    setError("");
  }

  function handleKeys(action: () => void) {
    return (event: KeyboardEvent) => {
      if (event.key === "Enter" && !busy) {
        event.preventDefault();
        action();
      } else if (event.key === "Escape") {
        cancel();
      }
    };
  }

  return <>
    <tr className={editing ? "rsvp-row-editing" : undefined} onKeyDown={editing ? handleKeys(save) : undefined}>
      <td data-label="Nome">{editing
        ? <input className="rsvp-edit-input" aria-label="Nome da confirmação" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} autoFocus />
        : <strong className="rsvp-name">{response.name}</strong>}</td>
      <td data-label="Presença">{editing
        ? <AttendanceSelect label="Presença" value={attendance} onChange={setAttendance} />
        : <AttendanceBadge value={response.attendance} />}</td>
      <td data-label="Samba">{editing
        ? <input className="rsvp-edit-input" aria-label="Sugestão de samba" value={song} onChange={(event) => setSong(event.target.value)} maxLength={200} />
        : response.song || <span className="muted">—</span>}</td>
      <td data-label="Recebido em" className="muted">{new Date(response.created_at).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}</td>
      <td><div className="rsvp-row-actions">
        {editing ? <>
          <button type="button" className="guest-action" onClick={save} disabled={busy}>{busy ? "Salvando..." : "Salvar"}</button>
          <button type="button" className="rsvp-cancel" onClick={cancel} disabled={busy}>Cancelar</button>
        </> : !adding && <>
          <button type="button" className="rsvp-edit" onClick={startEditing}>Editar</button>
          <button type="button" className="rsvp-edit" onClick={startAdding} title="Cadastrar outra pessoa com a mesma presença">+ Acompanhante</button>
        </>}
        {!adding && error && <span className="form-error" role="alert">{error}</span>}
        {success && <span className="rsvp-success" role="status">{success}</span>}
      </div></td>
    </tr>
    {adding && <tr className="rsvp-add-row" onKeyDown={handleKeys(addPerson)}>
      <td data-label="Acompanhante"><input className="rsvp-edit-input" aria-label="Nome do acompanhante" value={newName} onChange={(event) => setNewName(event.target.value)} placeholder={`Acompanhante de ${response.name}`} required minLength={2} maxLength={100} autoFocus /></td>
      <td data-label="Presença"><AttendanceSelect label="Presença do acompanhante" value={newAttendance} onChange={setNewAttendance} /></td>
      <td data-label="Samba"><input className="rsvp-edit-input" aria-label="Sugestão de samba do acompanhante" value={newSong} onChange={(event) => setNewSong(event.target.value)} maxLength={200} placeholder="Opcional" /></td>
      <td className="muted">Nova resposta</td>
      <td><div className="rsvp-row-actions">
        <button type="button" className="guest-action" onClick={addPerson} disabled={busy}>{busy ? "Adicionando..." : "Adicionar"}</button>
        <button type="button" className="rsvp-cancel" onClick={cancel} disabled={busy}>Cancelar</button>
        {error && <span className="form-error" role="alert">{error}</span>}
      </div></td>
    </tr>}
  </>;
}

function ResponsesPanel({ responses, filter, onFilterChange, onCreated, onUpdated }: {
  responses: Rsvp[];
  filter: Filter;
  onFilterChange: (filter: Filter) => void;
  onCreated: (response: Rsvp) => void;
  onUpdated: (response: Rsvp) => void;
}) {
  const [query, setQuery] = useState("");
  const [showForm, setShowForm] = useState(false);
  const normalizedQuery = normalizeName(query);
  const visible = responses.filter((response) => (filter === "todas" || response.attendance === filter) &&
    (!normalizedQuery || normalizeName(`${response.name} ${response.song ?? ""}`).includes(normalizedQuery)));
  const filters: { id: Filter; label: string }[] = [
    { id: "todas", label: `Todas (${responses.length})` },
    ...(["sim", "talvez", "nao"] as const).map((id) => ({ id, label: `${labels[id]} (${responses.filter((r) => r.attendance === id).length})` })),
  ];

  return <>
    <div className="panel-header">
      <div>
        <h2>Respostas <span>({responses.length})</span></h2>
        <p className="panel-hint">Edite uma resposta ou cadastre quem confirmou por outro canal.</p>
      </div>
      <div className="panel-header-actions">
        <button type="button" className="guest-action" onClick={() => setShowForm((value) => !value)} aria-expanded={showForm}>
          {showForm ? "Fechar cadastro" : "+ Nova resposta"}
        </button>
        <WhatsAppExport label="confirmados" text={formatConfirmedForWhatsApp(responses)} />
      </div>
    </div>
    {(showForm || responses.length === 0) && <AdminRsvpForm onCreated={onCreated} />}
    {responses.length > 0 && <div className="list-toolbar">
      <input type="search" className="toolbar-search" aria-label="Buscar respostas" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar por nome ou samba" />
      <div className="filter-chips" role="group" aria-label="Filtrar por presença">
        {filters.map((item) => <button key={item.id} type="button" className="filter-chip" aria-pressed={filter === item.id} onClick={() => onFilterChange(item.id)}>{item.label}</button>)}
      </div>
    </div>}
    {responses.length === 0 ? <p className="empty-state">Ainda não há respostas. Assim que alguém confirmar pelo convite, aparece aqui.</p>
      : visible.length === 0 ? <p className="empty-state">Nenhuma resposta encontrada com esses filtros. <button type="button" className="rsvp-edit" onClick={() => { setQuery(""); onFilterChange("todas"); }}>Limpar filtros</button></p>
        : <div className="table-scroll"><table className="rsvp-table"><thead><tr><th>Nome</th><th>Presença</th><th>Sugestão de samba</th><th>Recebido em</th><th><span className="visually-hidden">Ações</span></th></tr></thead><tbody>{visible.map((response) => <RsvpRow key={response.id} response={response}
          onCreated={onCreated} onUpdated={onUpdated} />)}</tbody></table></div>}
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
  const [filter, setFilter] = useState<Filter>("todas");
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash.slice(1), () => "");
  const activeTab: TabId = tabs.find((tab) => tab.id === hash)?.id ?? "respostas";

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

  function openTab(id: TabId) {
    if (id === activeTab) return;
    window.history.pushState(null, "", `#${id}`);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }

  function handleTabKeys(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    const index = tabs.findIndex((tab) => tab.id === activeTab);
    const next = tabs[(index + (event.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
    openTab(next.id);
    document.getElementById(`tab-${next.id}`)?.focus();
  }

  function showResponses(nextFilter: Filter) {
    setFilter(nextFilter);
    openTab("respostas");
  }

  const addResponse = (response: Rsvp) => setResponses((current) => [response, ...current]);
  const updateResponse = (updated: Rsvp) => setResponses((current) => current.map((item) => item.id === updated.id ? updated : item));
  const count = (value: Attendance) => responses.filter((response) => response.attendance === value).length;
  const summary: { id: Filter; value: number; label: string }[] = [
    { id: "todas", value: responses.length, label: "respostas" },
    { id: "sim", value: count("sim"), label: "confirmados" },
    { id: "talvez", value: count("talvez"), label: "talvez" },
    { id: "nao", value: count("nao"), label: "não poderão ir" },
  ];

  if (!supabase) return <main className="admin-shell"><Link href="/">← Voltar ao convite</Link><h1>Área do anfitrião</h1><p role="alert">Configure o Supabase para acessar o painel.</p></main>;
  const ready = !loading && session && !error;
  return <main className="admin-shell">
    <div className="admin-top">
      <Link href="/">← Voltar ao convite</Link>
      {session && <div className="admin-account"><span>{session.user.email}</span><button className="form-reset" onClick={signOut}>Sair</button></div>}
    </div>
    <p className="eyebrow dark-eyebrow"><span className="eyebrow-dot" /> ÁREA DO ANFITRIÃO</p>
    <h1>Os encontros<br /><em>começam aqui.</em></h1>
    {loading && <div className="admin-loading" role="status"><span className="spinner" aria-hidden="true" /> Carregando o painel...</div>}
    {!loading && !session && <form className="form-card admin-login" onSubmit={signIn}>
      <div className="form-heading"><span>ACESSO RESTRITO</span><span>✳</span></div>
      {linkSent ? <div className="login-sent" role="status">
        <p><strong>Link enviado para {email}.</strong></p>
        <p>Abra seu e-mail e clique no link para entrar. Se não encontrá-lo, verifique a pasta de spam.</p>
        <button type="button" className="rsvp-edit" onClick={() => setLinkSent(false)}>Usar outro e-mail ou reenviar</button>
      </div> : <>
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} required autoComplete="email" autoFocus placeholder="seu@email.com" />
        <button className="button button-dark form-submit" disabled={busy}>{busy ? "Enviando..." : "Enviar link de acesso"} <span>↗</span></button>
      </>}
    </form>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {ready && <>
      <div className="admin-summary">
        {summary.map((item) => <button key={item.id} type="button" className="summary-card" aria-pressed={activeTab === "respostas" && filter === item.id} onClick={() => showResponses(item.id)}>
          <strong>{item.value}</strong><span>{item.label}</span>
        </button>)}
      </div>
      <div className="admin-tabs" role="tablist" aria-label="Seções do painel" onKeyDown={handleTabKeys}>
        {tabs.map((tab) => <button key={tab.id} id={`tab-${tab.id}`} type="button" role="tab" aria-selected={activeTab === tab.id} aria-controls={`painel-${tab.id}`} tabIndex={activeTab === tab.id ? 0 : -1} onClick={() => openTab(tab.id)}>
          {tab.label}{tab.id === "respostas" && <span className="tab-count">{responses.length}</span>}
        </button>)}
      </div>
      <section id="painel-respostas" role="tabpanel" aria-labelledby="tab-respostas" hidden={activeTab !== "respostas"}>
        <ResponsesPanel responses={responses} filter={filter} onFilterChange={setFilter} onCreated={addResponse} onUpdated={updateResponse} />
      </section>
      <section id="painel-convidados" role="tabpanel" aria-labelledby="tab-convidados" hidden={activeTab !== "convidados"}>
        <AdminGuests responses={responses} onResponseCreated={addResponse} onResponseUpdated={updateResponse} />
      </section>
      <section id="painel-custos" role="tabpanel" aria-labelledby="tab-custos" hidden={activeTab !== "custos"}>
        <AdminExpenses />
      </section>
    </>}
  </main>;
}
