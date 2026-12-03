import { test } from "node:test";
import { strict as assert } from "node:assert";
import { prepareRsvp } from "../src/lib/rsvp.ts";

test("normaliza os dados e preserva acompanhante e sugestão", () => {
  assert.deepEqual(prepareRsvp({ name: "  Ana Silva  ", attendance: "sim", companion: true, song: "  Samba  " }), {
    name: "Ana Silva", attendance: "sim", companion: true, song: "Samba",
  });
});

test("não registra acompanhante quando a pessoa não vai", () => {
  assert.deepEqual(prepareRsvp({ name: "Ana", attendance: "nao", companion: true, song: " " }), {
    name: "Ana", attendance: "nao", companion: false, song: null,
  });
});

test("rejeita nome e música fora dos limites", () => {
  assert.throws(() => prepareRsvp({ name: " ", attendance: "sim", companion: false, song: "" }));
  assert.throws(() => prepareRsvp({ name: "Ana", attendance: "talvez", companion: false, song: "a".repeat(201) }));
});
