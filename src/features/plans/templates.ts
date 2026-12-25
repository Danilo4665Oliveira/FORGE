import type { DayOfWeek } from "./schedule";

type TemplateExercise = {
  name: string;
  targetSets: number;
  repsMin: number;
  repsMax: number;
  restSeconds: number;
};

type WeeklyTemplate = {
  id: string;
  name: string;
  days: readonly {
    dayOfWeek: DayOfWeek;
    name: string;
    exercises: readonly TemplateExercise[];
  }[];
};

function exercise(name: string, repsMin = 10, repsMax = repsMin, restSeconds = 60): TemplateExercise {
  return { name, targetSets: 3, repsMin, repsMax, restSeconds };
}

export const WEEKLY_TEMPLATES: readonly WeeklyTemplate[] = [
  {
    id: "abc-3x",
    name: "ABC Clássico (3x/semana)",
    days: [
      {
        dayOfWeek: 1,
        name: "Treino A — Peito, Ombros e Tríceps",
        exercises: [
          exercise("Supino inclinado"),
          exercise("Crucifixo", 10, 12),
          exercise("Desenvolvimento", 8, 12),
          exercise("Tríceps na corda", 10, 12),
        ],
      },
      {
        dayOfWeek: 3,
        name: "Treino B — Costas e Bíceps",
        exercises: [
          exercise("Puxada frontal", 8, 12),
          exercise("Remada curvada", 8, 12, 90),
          exercise("Rosca direta", 10, 12),
        ],
      },
      {
        dayOfWeek: 5,
        name: "Treino C — Pernas e Panturrilha",
        exercises: [
          exercise("Agachamento livre", 8, 10, 120),
          exercise("Leg press", 10, 12, 90),
          exercise("Mesa flexora", 10, 12),
          exercise("Panturrilha em pé", 12, 15),
        ],
      },
    ],
  },
  {
    id: "upper-lower-4x",
    name: "Upper / Lower (4x/semana)",
    days: [
      {
        dayOfWeek: 1,
        name: "Upper A",
        exercises: [
          exercise("Supino reto", 8, 10, 90),
          exercise("Remada curvada", 8, 10, 90),
          exercise("Elevação lateral", 12, 15),
          exercise("Tríceps na corda", 10, 12),
        ],
      },
      {
        dayOfWeek: 2,
        name: "Lower A",
        exercises: [
          exercise("Agachamento livre", 8, 10, 120),
          exercise("Mesa flexora", 10, 12),
          exercise("Panturrilha em pé", 12, 15),
        ],
      },
      {
        dayOfWeek: 4,
        name: "Upper B",
        exercises: [
          exercise("Supino inclinado"),
          exercise("Puxada frontal", 8, 12),
          exercise("Desenvolvimento", 8, 12),
          exercise("Rosca direta", 10, 12),
        ],
      },
      {
        dayOfWeek: 5,
        name: "Lower B",
        exercises: [
          exercise("Levantamento terra", 6, 8, 120),
          exercise("Leg press", 10, 12, 90),
          exercise("Cadeira extensora", 10, 12),
          exercise("Panturrilha em pé", 12, 15),
        ],
      },
    ],
  },
  {
    id: "full-body-3x",
    name: "Full Body (3x/semana)",
    days: [
      {
        dayOfWeek: 1,
        name: "Full Body A",
        exercises: [
          exercise("Agachamento livre", 8, 10, 120),
          exercise("Supino reto", 8, 10, 90),
          exercise("Puxada frontal", 8, 12),
          exercise("Abdominal supra", 12, 15, 45),
        ],
      },
      {
        dayOfWeek: 3,
        name: "Full Body B",
        exercises: [
          exercise("Levantamento terra", 6, 8, 120),
          exercise("Desenvolvimento", 8, 12),
          exercise("Remada curvada", 8, 12, 90),
          exercise("Panturrilha em pé", 12, 15),
        ],
      },
      {
        dayOfWeek: 5,
        name: "Full Body C",
        exercises: [
          exercise("Leg press", 10, 12, 90),
          exercise("Supino inclinado"),
          exercise("Remada curvada", 8, 12, 90),
          exercise("Mesa flexora", 10, 12),
        ],
      },
    ],
  },
];
