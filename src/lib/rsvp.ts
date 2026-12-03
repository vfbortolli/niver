export type Attendance = "sim" | "nao" | "talvez";

export type Rsvp = {
  id: string;
  created_at: string;
  name: string;
  attendance: Attendance;
  song: string | null;
};

export type RsvpInput = {
  name: string;
  attendance: Attendance;
  song: string;
};

export function prepareRsvp(input: RsvpInput) {
  const name = input.name.trim();
  const song = input.song.trim();
  if (name.length < 2 || name.length > 100) {
    throw new Error("Informe um nome com 2 a 100 caracteres.");
  }
  if (!["sim", "nao", "talvez"].includes(input.attendance)) {
    throw new Error("Selecione uma opção de presença.");
  }
  if (song.length > 200) {
    throw new Error("A sugestão de música deve ter até 200 caracteres.");
  }
  return {
    name,
    attendance: input.attendance,
    song: song || null,
  };
}
