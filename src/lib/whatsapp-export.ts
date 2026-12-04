import type { Guest, GuestGroup } from "./guests";
import type { Rsvp } from "./rsvp";

function listNames(names: string[]) {
  return names.sort((a, b) => a.localeCompare(b, "pt-BR"))
    .map((name, index) => `${index + 1}. ${name}`).join("\n");
}

export function formatGuestsForWhatsApp(guests: Guest[]) {
  const groups: GuestGroup[] = ["Aniversário", "Família Aniversário"];
  return [
    `*Lista de convidados (${guests.length})*`,
    ...groups.map((group) => {
      const names = guests.filter((guest) => guest.guest_group === group).map((guest) => guest.name);
      return `*${group} (${names.length})*\n${names.length ? listNames(names) : "Nenhum convidado."}`;
    }),
  ].join("\n\n");
}

export function formatConfirmedForWhatsApp(responses: Rsvp[]) {
  const names = responses.filter((response) => response.attendance === "sim").map((response) => response.name);
  return `*Confirmados (${names.length})*\n${names.length ? listNames(names) : "Nenhuma presença confirmada."}`;
}
