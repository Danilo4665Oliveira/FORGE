// Cálculos de estatísticas — funções puras, agregando por mês no fuso
// America/Sao_Paulo (decisão do projeto). Volume de musculação = soma de
// carga × repetições (peso corporal conta como 0 de carga).

export type SetLike = { weight_kg: number | null; reps: number };

export function volumeOfSets(sets: SetLike[]): number {
  return sets.reduce((acc, s) => acc + (s.weight_kg ?? 0) * s.reps, 0);
}

// Chave de mês 'YYYY-MM' no fuso de São Paulo (determinística).
export function monthKey(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
  }).format(new Date(iso));
}

// 'YYYY-MM' → 'MM/YYYY' para exibição.
export function monthLabel(key: string): string {
  const [y, m] = key.split("-");
  return `${m}/${y}`;
}

export type MonthPoint = { month: string; label: string; value: number };

// Agrega valores por mês, ordenados cronologicamente.
export function aggregateByMonth(
  rows: { date: string; value: number }[],
): MonthPoint[] {
  const mapa = new Map<string, number>();
  for (const r of rows) {
    const k = monthKey(r.date);
    mapa.set(k, (mapa.get(k) ?? 0) + r.value);
  }
  return [...mapa.entries()]
    .sort((a, b) => (a[0] < b[0] ? -1 : 1))
    .map(([month, value]) => ({ month, label: monthLabel(month), value }));
}
