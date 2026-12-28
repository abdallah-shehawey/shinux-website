import "server-only";
import { QUESTIONS_CACHE_REVALIDATE } from "@/lib/cache-windows";
import { cachedRead } from "@/lib/cached-read";
import { createAnonClient } from "@/lib/supabase/anon";

/** question_id -> explicit position (lower = earlier), from public.question_order.
 *  Cached under the shared "questions" tag — reordering busts it like any other
 *  Q&A mutation. */
export const getQuestionOrder = cachedRead<Record<string, number>>(
  async () => {
    const supabase = createAnonClient();
    const { data, error } = await supabase.from("question_order").select("question_id, position");
    if (error) throw error;

    const map: Record<string, number> = {};
    for (const row of data as { question_id: string; position: number }[]) {
      map[row.question_id] = row.position;
    }
    return map;
  },
  {},
  ["questions-order"],
  { revalidate: QUESTIONS_CACHE_REVALIDATE, tags: ["questions"] },
);
