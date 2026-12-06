import { test } from "node:test";
import { strict as assert } from "node:assert";
import { countGuestAttendance, normalizeName, suggestResponses } from "../src/lib/guests.ts";
import type { Rsvp } from "../src/lib/rsvp.ts";

const responses: Rsvp[] = [
  { id: "1", name: "João Silva", attendance: "sim", song: null, created_at: "2026-01-01" },
  { id: "2", name: "Joao", attendance: "talvez", song: null, created_at: "2026-01-01" },
  { id: "3", name: "Joana", attendance: "nao", song: null, created_at: "2026-01-01" },
  { id: "4", name: "Bimba", attendance: "sim", song: null, created_at: "2026-01-01" },
];

test("conta respostas vinculadas por situação e trata o restante como sem resposta", () => {
  const guests = [
    { id: "g1", name: "Ana", guest_group: "Aniversário", rsvp_id: "1" },
    { id: "g2", name: "Bia", guest_group: "Aniversário", rsvp_id: "3" },
    { id: "g3", name: "Caio", guest_group: "Família Aniversário", rsvp_id: "2" },
    { id: "g4", name: "Dani", guest_group: "Aniversário", rsvp_id: null },
    { id: "g5", name: "Eva", guest_group: "Aniversário", rsvp_id: "missing" },
  ] as const;
  assert.deepEqual(countGuestAttendance([...guests], responses), {
    confirmed: 1,
    declined: 1,
    maybe: 1,
    unanswered: 2,
  });
});

test("normaliza acentos e pontuação para a busca", () => {
  assert.equal(normalizeName("  João - Silva "), "joao silva");
});

test("sugere nomes exatos primeiro e palavras inteiras, sem confundir prefixos", () => {
  assert.deepEqual(suggestResponses("Joao", responses).map((response) => response.id), ["2", "1"]);
  assert.deepEqual(suggestResponses("Diego - Bimba", responses).map((response) => response.id), ["4"]);
});

test("não sugere por palavras curtas ou nome vazio", () => {
  assert.deepEqual(suggestResponses("Ju", responses), []);
  assert.deepEqual(suggestResponses(" ", responses), []);
  const shortName: Rsvp = { id: "5", name: "Ju", attendance: "sim", song: null, created_at: "2026-01-01" };
  assert.deepEqual(suggestResponses("Ju", [shortName]).map((response) => response.id), ["5"]);
});
