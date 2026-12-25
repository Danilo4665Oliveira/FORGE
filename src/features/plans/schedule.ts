export type DayOfWeek = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export const WEEKDAYS_ORDER: readonly DayOfWeek[] = [1, 2, 3, 4, 5, 6, 0];
export const WEEKDAY_LABELS = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"] as const;
export const WEEKDAY_SHORT_LABELS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"] as const;

const saoPauloWeekday = new Intl.DateTimeFormat("en-US", {
  timeZone: "America/Sao_Paulo",
  weekday: "short",
});
const englishWeekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export function getTodayDayOfWeek(now = new Date()): DayOfWeek {
  return englishWeekdays.indexOf(saoPauloWeekday.format(now)) as DayOfWeek;
}

export function formatRestTime(seconds: number): string {
  if (seconds === 0) return "Sem descanso";
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return remainder ? `${minutes} min ${remainder}s` : `${minutes} min`;
}

export function formatPlanPrescription(
  targetSets: number,
  repsMin: number,
  repsMax: number,
  restSeconds: number,
): string {
  const reps = repsMin === repsMax ? repsMin : `${repsMin}–${repsMax}`;
  const rest = restSeconds === 0 ? "sem descanso" : `${formatRestTime(restSeconds)} descanso`;
  return `${targetSets} × ${reps} · ${rest}`;
}

export function groupPlansByWeekday<T extends { day_of_week: number | null }>(plans: T[]) {
  const byDay: Record<DayOfWeek, T[]> = { 0: [], 1: [], 2: [], 3: [], 4: [], 5: [], 6: [] };
  const unscheduled: T[] = [];
  for (const plan of plans) {
    const day = WEEKDAYS_ORDER.find((day) => day === plan.day_of_week);
    if (day === undefined) unscheduled.push(plan);
    else byDay[day].push(plan);
  }
  return { byDay, unscheduled };
}
