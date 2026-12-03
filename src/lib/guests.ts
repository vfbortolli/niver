import type { Rsvp } from "./rsvp";

export type GuestGroup = "Aniversário" | "Família Aniversário";

export type Guest = {
  id: string;
  name: string;
  guest_group: GuestGroup;
  rsvp_id: string | null;
};

export function normalizeName(name: string) {
  return name.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/[^a-z0-9]+/g, " ").trim().replace(/\s+/g, " ");
}

export function suggestResponses(name: string, responses: Rsvp[]) {
  const normalized = normalizeName(name);
  if (!normalized) return [];
  const words = normalized.split(" ").filter((word) => word.length >= 3);
  return responses
    .map((response) => {
      const responseName = normalizeName(response.name);
      const responseWords = responseName.split(" ");
      const score = responseName === normalized ? 2 : words.some((word) => responseWords.includes(word)) ? 1 : 0;
      return { response, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ response }) => response);
}
