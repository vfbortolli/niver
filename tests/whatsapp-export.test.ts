import { test } from "node:test";
import { strict as assert } from "node:assert";
import { formatConfirmedForWhatsApp, formatGuestsForWhatsApp } from "../src/lib/whatsapp-export.ts";
import type { Guest } from "../src/lib/guests.ts";
import type { Rsvp } from "../src/lib/rsvp.ts";

test("exporta todos os convidados por grupo, ordenados e preservando nomes repetidos", () => {
  const guests: Guest[] = [
    { id: "1", name: "Zeca", guest_group: "Aniversário", rsvp_id: null },
    { id: "2", name: "Ana", guest_group: "Família Aniversário", rsvp_id: "1" },
    { id: "3", name: "Zeca", guest_group: "Aniversário", rsvp_id: "2" },
    { id: "4", name: "Bia", guest_group: "Aniversário", rsvp_id: null },
  ];
  assert.equal(formatGuestsForWhatsApp(guests), "*Lista de convidados (4)*\n\n*Aniversário (3)*\n1. Bia\n2. Zeca\n3. Zeca\n\n*Família Aniversário (1)*\n1. Ana");
});

test("exporta somente respostas confirmadas, mesmo sem vínculo, e preserva duplicatas", () => {
  const responses: Rsvp[] = [
    { id: "1", name: "Zeca", attendance: "sim", song: null, created_at: "2026-01-01" },
    { id: "2", name: "Ana", attendance: "talvez", song: null, created_at: "2026-01-01" },
    { id: "3", name: "Bia", attendance: "sim", song: "Samba", created_at: "2026-01-01" },
    { id: "4", name: "Zeca", attendance: "sim", song: null, created_at: "2026-01-01" },
    { id: "5", name: "Clara", attendance: "nao", song: null, created_at: "2026-01-01" },
  ];
  assert.equal(formatConfirmedForWhatsApp(responses), "*Confirmados (3)*\n1. Bia\n2. Zeca\n3. Zeca");
});

test("indica listas vazias", () => {
  assert.equal(formatGuestsForWhatsApp([]), "*Lista de convidados (0)*\n\n*Aniversário (0)*\nNenhum convidado.\n\n*Família Aniversário (0)*\nNenhum convidado.");
  assert.equal(formatConfirmedForWhatsApp([]), "*Confirmados (0)*\nNenhuma presença confirmada.");
});
