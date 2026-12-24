// Tipos da biblioteca de exercícios. Espelham o schema do banco
// (supabase/migrations). Mantidos à mão por enquanto; podem ser
// substituídos por tipos gerados do Supabase quando as tabelas existirem.

export const MUSCLE_GROUPS = [
  "Peito",
  "Costas",
  "Pernas",
  "Ombros",
  "Bíceps",
  "Tríceps",
  "Abdômen",
  "Glúteos",
  "Panturrilha",
  "Antebraço",
  "Corpo inteiro",
] as const;

export type MuscleGroup = (typeof MUSCLE_GROUPS)[number];

export type ExerciseOrigin = "system" | "user";

export type ImageStorageProvider =
  | "public_asset"
  | "supabase_storage"
  | "external_url";

export type ExerciseImage = {
  id: string;
  exercise_id: string;
  position: number;
  storage_provider: ImageStorageProvider;
  public_asset_path: string | null;
  storage_bucket: string | null;
  storage_path: string | null;
  external_url: string | null;
  alt_text: string;
};

export type Exercise = {
  id: string;
  origin: ExerciseOrigin;
  owner_id: string | null;
  name: string;
  muscle_group: MuscleGroup;
  equipment: string | null;
  description: string | null;
  archived_at: string | null;
  created_at: string;
  updated_at: string;
};
