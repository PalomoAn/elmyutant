import {supabase} from "@/lib/supabase";

export type Post = {
  id: string;
  slug: string;
  title: string;
  body: string;
  published: boolean;
  created_at: string;
};


export async function getPost(slug: string): Promise<Post | null>{
    const {data, error} = await supabase
    .from("posts")
    .select("*")
    .eq("slug", slug)
    .eq("published", true)
    .maybeSingle();

    if (error) throw new Error(error.message);
  return data;
}

// Just what lists need (Diary window, sitemap, static params), without the
// post bodies, which get bigger with every post I write.
export async function getPostList(): Promise<Pick<Post, "id" | "slug" | "title" | "created_at">[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("id, slug, title, created_at")
    .eq("published", true)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);
  return data ?? [];
}