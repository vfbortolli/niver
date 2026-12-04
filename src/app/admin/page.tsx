"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import type { Session } from "@supabase/supabase-js";
import AdminRsvpForm from "@/components/admin-rsvp-form";
import AdminGuests from "@/components/admin-guests";
import AdminExpenses from "@/components/admin-expenses";
import WhatsAppExport from "@/components/whatsapp-export";
import { supabase } from "@/lib/supabase";
import type { Attendance, Rsvp } from "@/lib/rsvp";
import { formatConfirmedForWhatsApp } from "@/lib/whatsapp-export";

const labels: Record<Attendance, string> = { sim: "Sim", nao: "Não", talvez: "Talvez" };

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
      {responses.length === 0 ? <p>Ainda não há respostas.</p> : <div className="table-scroll"><table><thead><tr><th>Nome</th><th>Presença</th><th>Sugestão de samba</th><th>Recebido em</th></tr></thead><tbody>{responses.map((r) => <tr key={r.id}><td>{r.name}</td><td>{labels[r.attendance]}</td><td>{r.song || "—"}</td><td>{new Date(r.created_at).toLocaleString("pt-BR")}</td></tr>)}</tbody></table></div>}
    </>}
  </main>;
}
