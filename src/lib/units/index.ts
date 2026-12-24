// Formatação de unidades do FORGE. Funções puras.

// Duração em mm:ss (ou h:mm:ss acima de 1 hora).
export function formatDuration(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const dois = (n: number) => String(n).padStart(2, "0");
  return h > 0 ? `${h}:${dois(m)}:${dois(sec)}` : `${m}:${dois(sec)}`;
}

// Duração a partir de milissegundos (para os cronômetros).
export function formatMs(ms: number): string {
  return formatDuration(Math.ceil(ms / 1000));
}

// Carga em kg (sem casas quando inteiro; uma casa caso contrário).
export function formatWeight(kg: number | null): string {
  if (kg == null) return "—";
  return `${Number.isInteger(kg) ? kg : kg.toFixed(1)} kg`;
}

// Data e hora em pt-BR, no fuso America/Sao_Paulo (decisão do projeto).
// Fuso fixo garante render consistente no servidor (evita divergência).
export function formatDateTimeBR(iso: string): string {
  return new Date(iso).toLocaleString("pt-BR", {
    timeZone: "America/Sao_Paulo",
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

// Ritmo de corrida em min/km, a partir de distância (km) e tempo (s).
// Será usado no módulo de corrida.
export function formatPace(distanceKm: number, durationSeconds: number): string {
  if (distanceKm <= 0 || durationSeconds <= 0) return "—";
  const secPerKm = durationSeconds / distanceKm;
  return `${formatDuration(secPerKm)} /km`;
}
