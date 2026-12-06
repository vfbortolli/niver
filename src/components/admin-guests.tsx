"use client";

import { useState, type FormEvent } from "react";
import { countGuestAttendance, normalizeName, suggestResponses, type Guest, type GuestGroup } from "@/lib/guests";
import type { Attendance, Rsvp } from "@/lib/rsvp";
import { supabase } from "@/lib/supabase";
import { formatGuestsForWhatsApp } from "@/lib/whatsapp-export";
import WhatsAppExport from "@/components/whatsapp-export";

const labels: Record<Attendance, string> = { sim: "Sim", nao: "Não", talvez: "Talvez" };
const columns = "id, name, guest_group, rsvp_id";

function responseLabel(response: Rsvp) {
  return `${response.name} · ${labels[response.attendance]} · ${new Date(response.created_at).toLocaleString("pt-BR")}`;
}

function GuestRow({ guest, responses, usedIds, onUpdated, onRemoved }: {
  guest: Guest;
  responses: Rsvp[];
  usedIds: Set<string>;
  onUpdated: (guest: Guest) => void;
  onRemoved: (id: string) => void;
}) {
  const [selected, setSelected] = useState(guest.rsvp_id ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const available = responses.filter((response) => !usedIds.has(response.id) || response.id === guest.rsvp_id);
  const suggestions = suggestResponses(guest.name, available);
  const suggestionIds = new Set(suggestions.map((response) => response.id));
  const others = available.filter((response) => !suggestionIds.has(response.id));
  const linked = responses.find((response) => response.id === guest.rsvp_id);

  async function save() {
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data, error: updateError } = await supabase.from("guests")
        .update({ rsvp_id: selected || null }).eq("id", guest.id).select(columns).single();
      if (updateError) throw updateError;
      onUpdated(data);
    } catch (updateError) {
      console.error("Erro ao vincular resposta:", updateError);
      setError("Não foi possível salvar o vínculo. Atualize a página e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!window.confirm(`Remover ${guest.name} da lista de convidados? A resposta vinculada não será apagada.`)) return;
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { error: deleteError } = await supabase.from("guests").delete().eq("id", guest.id).select("id").single();
      if (deleteError) throw deleteError;
      onRemoved(guest.id);
    } catch (deleteError) {
      console.error("Erro ao remover convidado:", deleteError);
      setError("Não foi possível remover a pessoa. Atualize a página e tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  return <li className="guest-item">
    <div className="guest-item-heading"><div><strong>{guest.name}</strong><span>{guest.guest_group}</span></div>
      <button type="button" className="guest-remove" disabled={busy} onClick={remove} aria-label={`Remover ${guest.name}`}>Remover</button>
    </div>
    <p className="guest-status">{linked ? `Vinculado: ${responseLabel(linked)}` : suggestions.length > 0
      ? `${suggestions.length} ${suggestions.length === 1 ? "possível correspondência" : "possíveis correspondências"} — confira antes de vincular.`
      : "Sem resposta vinculada."}</p>
    <details className="guest-match">
      <summary>{linked ? "Alterar vínculo" : "Conferir e vincular resposta"}</summary>
      <label htmlFor={`match-${guest.id}`}>Resposta de {guest.name}</label>
      <select id={`match-${guest.id}`} value={selected} onChange={(event) => setSelected(event.target.value)} disabled={busy}>
        <option value="">Nenhuma resposta vinculada</option>
        {suggestions.length > 0 && <optgroup label="Possíveis correspondências">{suggestions.map((response) => <option key={response.id} value={response.id}>{responseLabel(response)}</option>)}</optgroup>}
        {others.length > 0 && <optgroup label="Outras respostas">{others.map((response) => <option key={response.id} value={response.id}>{responseLabel(response)}</option>)}</optgroup>}
      </select>
      <button type="button" className="guest-action" onClick={save} disabled={busy || selected === (guest.rsvp_id ?? "")}>{busy ? "Salvando..." : "Salvar vínculo"}</button>
    </details>
    {error && <p className="form-error" role="alert">{error}</p>}
  </li>;
}

export default function AdminGuests({ responses }: { responses: Rsvp[] }) {
  const [guests, setGuests] = useState<Guest[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState("");
  const [group, setGroup] = useState<GuestGroup>("Aniversário");
  const [search, setSearch] = useState("");
  const [onlyUnlinked, setOnlyUnlinked] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function load() {
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data, error: queryError } = await supabase.from("guests").select(columns).order("name");
      if (queryError) throw queryError;
      setGuests(data);
      setLoaded(true);
    } catch (queryError) {
      console.error("Erro ao carregar convidados:", queryError);
      setError("Não foi possível carregar os convidados. Confira se a migração do banco foi aplicada e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 100) {
      setError("Informe um nome com 2 a 100 caracteres.");
      return;
    }
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { data, error: insertError } = await supabase.from("guests")
        .insert({ name: trimmed, guest_group: group }).select(columns).single();
      if (insertError) throw insertError;
      setGuests((current) => [...current, data].sort((a, b) => a.name.localeCompare(b.name, "pt-BR")));
      setName("");
    } catch (insertError) {
      console.error("Erro ao adicionar convidado:", insertError);
      setError("Não foi possível adicionar a pessoa. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  const usedIds = new Set(guests.flatMap((guest) => guest.rsvp_id ? [guest.rsvp_id] : []));
  const unlinkedResponses = responses.filter((response) => !usedIds.has(response.id));
  const attendanceCounts = countGuestAttendance(guests, responses);
  const potentialAttendance = attendanceCounts.confirmed + attendanceCounts.maybe + attendanceCounts.unanswered;
  const filtered = guests.filter((guest) => normalizeName(guest.name).includes(normalizeName(search)) && (!onlyUnlinked || !guest.rsvp_id));
  return <section className="admin-guests" aria-labelledby="guests-heading">
    <h2 id="guests-heading">Lista de convidados</h2>
    <p>Compare as respostas com sua lista. Sugestões por nome podem estar erradas: confira e salve cada vínculo manualmente.</p>
    {!loaded && <button className="guest-action guest-load" type="button" onClick={load} disabled={loading}>{loading ? "Carregando..." : "Abrir lista de convidados"}</button>}
    {error && <p className="form-error" role="alert">{error}</p>}
    {loaded && <>
      <p className="guest-counts">{guests.length} convidados · {usedIds.size} com resposta vinculada · {unlinkedResponses.length} respostas sem vínculo</p>
      <p className="guest-counts">Entre os convidados: {attendanceCounts.confirmed} confirmados · {attendanceCounts.declined} disseram que não vão · {attendanceCounts.maybe} talvez · {attendanceCounts.unanswered} sem resposta</p>
      <p className="guest-potential">Potencial máximo de público: <strong>{potentialAttendance}</strong> pessoas, contando quem confirmou, quem está em dúvida e quem ainda não respondeu.</p>
      <WhatsAppExport label="convidados" text={formatGuestsForWhatsApp(guests)} />
      {unlinkedResponses.length > 0 && <details className="guest-match guest-unlinked">
        <summary>Ver respostas sem vínculo</summary>
        <ul>{unlinkedResponses.map((response) => <li key={response.id}>{responseLabel(response)}</li>)}</ul>
      </details>}
      <form className="form-card guest-add" onSubmit={add}>
        <div className="form-heading"><span>ADICIONAR CONVIDADO</span><span>✳</span></div>
        <label htmlFor="new-guest-name">Nome</label>
        <input id="new-guest-name" type="text" value={name} onChange={(event) => setName(event.target.value)} required minLength={2} maxLength={100} />
        <label htmlFor="new-guest-group">Lista</label>
        <select id="new-guest-group" value={group} onChange={(event) => {
          if (event.target.value === "Aniversário" || event.target.value === "Família Aniversário") setGroup(event.target.value);
        }}><option>Aniversário</option><option>Família Aniversário</option></select>
        <button className="guest-action" disabled={busy}>{busy ? "Adicionando..." : "Adicionar"}</button>
      </form>
      <div className="guest-filters">
        <label htmlFor="guest-search">Buscar convidado</label>
        <input id="guest-search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Digite um nome" />
        <label className="guest-filter-check"><input type="checkbox" checked={onlyUnlinked} onChange={(event) => setOnlyUnlinked(event.target.checked)} /> Somente sem resposta vinculada</label>
      </div>
      {filtered.length === 0 ? <p>Nenhum convidado encontrado.</p> : <ul className="guest-list">{filtered.map((guest) => <GuestRow key={guest.id} guest={guest} responses={responses} usedIds={usedIds}
        onUpdated={(updated) => setGuests((current) => current.map((item) => item.id === updated.id ? updated : item))}
        onRemoved={(id) => setGuests((current) => current.filter((item) => item.id !== id))} />)}</ul>}
    </>}
  </section>;
}
