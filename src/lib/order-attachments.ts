import { supabase } from "@/integrations/supabase/client";
import type { ProblemAttachment } from "@/components/service/ProblemMediaAttachments";

export async function uploadOrderAttachments(
  userId: string,
  orderId: string,
  attachments: ProblemAttachment[],
): Promise<string[]> {
  const urls: string[] = [];
  for (const item of attachments) {
    const ext = item.file.name.split(".").pop() || (item.kind === "image" ? "jpg" : "webm");
    const path = `order-attachments/${userId}/${orderId}/${Date.now()}_${Math.random().toString(36).slice(2)}.${ext}`;
    const { error } = await supabase.storage.from("images").upload(path, item.file, {
      contentType: item.file.type,
      upsert: false,
    });
    if (error) throw error;
    const { data } = supabase.storage.from("images").getPublicUrl(path);
    urls.push(data.publicUrl);
  }
  return urls;
}
