import { test } from "node:test";
import { strict as assert } from "node:assert";
import { prepareRsvp } from "../src/lib/rsvp.ts";

test("normaliza os dados e preserva a sugestão", () => {
  assert.deepEqual(prepareRsvp({ name: "  Ana Silva  ", attendance: "sim", song: "  Samba  " }), {
    name: "Ana Silva", attendance: "sim", song: "Samba",
  });
});

test("normaliza uma resposta sem sugestão", () => {
  assert.deepEqual(prepareRsvp({ name: "Ana", attendance: "nao", song: " " }), {
    name: "Ana", attendance: "nao", song: null,
  });
});

test("rejeita nome e música fora dos limites", () => {
  assert.throws(() => prepareRsvp({ name: " ", attendance: "sim", song: "" }));
  assert.throws(() => prepareRsvp({ name: "Ana", attendance: "talvez", song: "a".repeat(201) }));
});
