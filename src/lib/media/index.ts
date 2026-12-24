import { supabaseEnv } from "@/lib/supabase/env";
import type { ExerciseImage } from "@/types/exercise";

// Resolve a URL de exibição de uma imagem de exercício a partir do provedor
// de armazenamento. Este é o único lugar que conhece a origem da imagem;
// migrar de public_asset para Supabase Storage no futuro muda só os dados.
export function resolveImageUrl(
  img: Pick<
    ExerciseImage,
    "storage_provider" | "public_asset_path" | "storage_bucket" | "storage_path" | "external_url"
  >,
): string | null {
  switch (img.storage_provider) {
    case "public_asset":
      return img.public_asset_path;
    case "external_url":
      return img.external_url;
    case "supabase_storage": {
      const env = supabaseEnv();
      if (!env || !img.storage_bucket || !img.storage_path) return null;
      return `${env.url}/storage/v1/object/public/${img.storage_bucket}/${img.storage_path}`;
    }
    default:
      return null;
  }
}
