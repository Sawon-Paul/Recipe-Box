import { createClient } from "@/lib/supabase/client";
import type { Recipe, RecipeDraft } from "@/lib/recipes";

const supabase = createClient();

export async function currentUserId() {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Your session has ended. Please log in again.");
  return user.id;
}

/** Shrinks big phone photos before upload. Redrawing also removes hidden details, such as where a photo was taken. */
async function shrink(file: File): Promise<Blob> {
  const unreadable = () => new Error("That picture can't be opened. Try a JPG or PNG.");
  const bitmap = await createImageBitmap(file).catch(() => { throw unreadable(); });
  const scale = Math.min(1, 1400 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((done, fail) => canvas.toBlob((blob) => (blob ? done(blob) : fail(unreadable())), "image/webp", 0.85));
}
/** Photos go in a folder named after the person, which is the only place the database lets them write. */
async function uploadPhoto(file: File) {
  const blob = await shrink(file), folder = await currentUserId(), ext = (blob.type.split("/")[1] || "jpg").replace("jpeg", "jpg");
  const { data, error } = await supabase.storage.from("recipe").upload(`${folder}/${crypto.randomUUID()}.${ext}`, blob, { contentType: blob.type });
  if (error) throw error;
  return supabase.storage.from("recipe").getPublicUrl(data.path).data.publicUrl;
}

export const recipeService = {
  async list() {
    const { data, error } = await supabase.from("recipes").select("*").eq("user_id", await currentUserId()).order("title");
    if (error) throw error;
    return data as Recipe[];
  },
  async add(draft: RecipeDraft, photo?: File | null) {
    const user_id = await currentUserId();
    const image_url = photo ? await uploadPhoto(photo) : "";
    const { data, error } = await supabase.from("recipes").insert({ ...draft, image_url, user_id, is_favorite: false }).select().single();
    if (error) throw error;
    return data as Recipe;
  },
  /** photo: a new file, null to remove the picture, or undefined to leave it alone. */
  async update(id: string, draft: RecipeDraft, photo?: File | null) {
    const image = photo === undefined ? {} : { image_url: photo ? await uploadPhoto(photo) : "" };
    const { data, error } = await supabase.from("recipes").update({ ...draft, ...image }).eq("id", id).select().single();
    if (error) throw error;
    return data as Recipe;
  },
  async remove(id: string) {
    const { error } = await supabase.from("recipes").delete().eq("id", id);
    if (error) throw error;
  },
  async setFavorite(id: string, is_favorite: boolean) {
    const { error } = await supabase.from("recipes").update({ is_favorite }).eq("id", id);
    if (error) throw error;
  },
};
