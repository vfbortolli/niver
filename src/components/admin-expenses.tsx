"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { supabase } from "@/lib/supabase";

const categories = ["Local", "Comida", "Bebida", "Decoração", "Música", "Outros"] as const;
type ExpenseCategory = (typeof categories)[number];
type Expense = {
  id: string;
  created_at: string;
  category: ExpenseCategory;
  description: string | null;
  amount: number;
};

const columns = "id, created_at, category, description, amount";
const currency = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

function isExpenseCategory(value: string): value is ExpenseCategory {
  return categories.some((item) => item === value);
}

export default function AdminExpenses() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState<ExpenseCategory>("Outros");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const descriptionInput = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    let active = true;
    client.from("expenses").select(columns).order("created_at", { ascending: false }).then(({ data, error: queryError }) => {
      if (!active) return;
      if (queryError) {
        console.error("Erro ao carregar despesas:", queryError);
        setError("Não foi possível carregar as despesas. Confira se a migração de custos foi aplicada e tente novamente.");
      } else {
        setExpenses(data);
        setLoaded(true);
      }
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  async function load() {
    if (!supabase) {
      setError("O Supabase não está configurado.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    try {
      const { data, error: queryError } = await supabase.from("expenses").select(columns).order("created_at", { ascending: false });
      if (queryError) throw queryError;
      setExpenses(data);
      setLoaded(true);
    } catch (loadError) {
      console.error("Erro ao carregar despesas:", loadError);
      setError("Não foi possível carregar as despesas. Confira se a migração de custos foi aplicada e tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setCategory("Outros");
    setDescription("");
    setAmount("");
    setEditingId(null);
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }
    const parsedAmount = Number(amount);
    const cents = Math.round(parsedAmount * 100);
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0 || parsedAmount > 9999999999.99 || Math.abs(parsedAmount * 100 - cents) > 1e-8) {
      setError("Informe um valor válido, maior que zero e com até duas casas decimais.");
      return;
    }
    const trimmedDescription = description.trim();
    if (trimmedDescription.length > 120) {
      setError("A descrição deve ter até 120 caracteres.");
      return;
    }

    const expense = {
      category,
      description: trimmedDescription || null,
      amount: cents / 100,
    };
    setBusy(true);
    try {
      if (editingId) {
        const { data, error: updateError } = await supabase.from("expenses").update(expense)
          .eq("id", editingId).select(columns).single();
        if (updateError) throw updateError;
        setExpenses((current) => current.map((item) => item.id === editingId ? data : item));
      } else {
        const { data, error: insertError } = await supabase.from("expenses").insert(expense).select(columns).single();
        if (insertError) throw insertError;
        setExpenses((current) => [data, ...current]);
      }
      resetForm();
      descriptionInput.current?.focus();
    } catch (saveError) {
      console.error("Erro ao salvar despesa:", saveError);
      setError("Não foi possível salvar a despesa. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  function edit(expense: Expense) {
    setEditingId(expense.id);
    setCategory(expense.category);
    setDescription(expense.description ?? "");
    setAmount(String(expense.amount));
    setError("");
    descriptionInput.current?.scrollIntoView({ behavior: "smooth", block: "center" });
    descriptionInput.current?.focus({ preventScroll: true });
  }

  async function remove(expense: Expense) {
    if (!window.confirm(`Remover a despesa de ${currency.format(expense.amount)}?`)) return;
    if (!supabase) {
      setError("O Supabase não está configurado.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const { error: deleteError } = await supabase.from("expenses").delete().eq("id", expense.id).select("id").single();
      if (deleteError) throw deleteError;
      setExpenses((current) => current.filter((item) => item.id !== expense.id));
      if (editingId === expense.id) resetForm();
    } catch (deleteError) {
      console.error("Erro ao remover despesa:", deleteError);
      setError("Não foi possível remover a despesa. Tente novamente.");
    } finally {
      setBusy(false);
    }
  }

  const total = expenses.reduce((sum, expense) => sum + Math.round(expense.amount * 100), 0) / 100;
  const byCategory = categories
    .map((item) => ({ category: item, total: expenses.filter((expense) => expense.category === item).reduce((sum, expense) => sum + Math.round(expense.amount * 100), 0) / 100 }))
    .filter((item) => item.total > 0)
    .sort((a, b) => b.total - a.total);

  return <section className="admin-expenses" aria-labelledby="expenses-heading">
    <div className="panel-header">
      <div>
        <h2 id="expenses-heading">Controle de custos</h2>
        <p className="panel-hint">Registre os gastos por categoria e acompanhe o total da festa.</p>
      </div>
    </div>
    {loading && <div className="admin-loading" role="status"><span className="spinner" aria-hidden="true" /> Carregando despesas...</div>}
    {error && !loaded && <p className="form-error" role="alert">{error}</p>}
    {!loaded && !loading && <button className="guest-action" type="button" onClick={load}>Tentar novamente</button>}
    {loaded && <>
      <div className="expense-total"><span>Total registrado</span><strong>{currency.format(total)}</strong></div>
      {byCategory.length > 0 && <ul className="expense-breakdown" aria-label="Total por categoria">
        {byCategory.map((item) => <li key={item.category}>
          <div><span>{item.category}</span><strong>{currency.format(item.total)}</strong></div>
          <div className="expense-bar" aria-hidden="true"><span style={{ width: `${(item.total / total) * 100}%` }} /></div>
        </li>)}
      </ul>}
      <form className="form-card expense-form" onSubmit={save}>
        <div className="form-heading"><span>{editingId ? "EDITAR DESPESA" : "ADICIONAR DESPESA"}</span><span>✳</span></div>
        <label htmlFor="expense-category">Tipo</label>
        <select id="expense-category" value={category} onChange={(event) => {
          if (isExpenseCategory(event.target.value)) setCategory(event.target.value);
        }} disabled={busy}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
        <label htmlFor="expense-description">Descrição <span className="optional">OPCIONAL</span></label>
        <input id="expense-description" ref={descriptionInput} type="text" value={description} onChange={(event) => setDescription(event.target.value)} maxLength={120} placeholder="Ex.: gelo, aluguel do espaço" disabled={busy} />
        <label htmlFor="expense-amount">Valor (R$)</label>
        <input id="expense-amount" type="number" value={amount} onChange={(event) => setAmount(event.target.value)} min="0.01" max="9999999999.99" step="0.01" placeholder="0,00" required disabled={busy} />
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="expense-form-actions">
          <button className="guest-action" type="submit" disabled={busy}>{busy ? "Salvando..." : editingId ? "Salvar alteração" : "Adicionar despesa"}</button>
          {editingId && <button className="expense-cancel" type="button" onClick={resetForm} disabled={busy}>Cancelar</button>}
        </div>
      </form>
      {expenses.length === 0 ? <p className="empty-state">Nenhuma despesa registrada ainda.</p> : <div className="table-scroll">
        <table className="expense-table"><thead><tr><th>Tipo</th><th>Descrição</th><th>Data</th><th>Valor</th><th>Ações</th></tr></thead><tbody>
          {expenses.map((expense) => <tr key={expense.id} className={editingId === expense.id ? "rsvp-row-editing" : undefined}>
            <td>{expense.category}</td><td>{expense.description || "—"}</td><td>{new Date(expense.created_at).toLocaleDateString("pt-BR")}</td>
            <td>{currency.format(expense.amount)}</td><td className="expense-actions">
              <button type="button" onClick={() => edit(expense)} disabled={busy}>Editar</button>
              <button type="button" onClick={() => remove(expense)} disabled={busy}>Remover</button>
            </td>
          </tr>)}
        </tbody></table>
      </div>}
    </>}
  </section>;
}
