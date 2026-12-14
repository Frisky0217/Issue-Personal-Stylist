import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { NextResponse, type NextRequest } from "next/server";
import { anthropic } from "@/lib/anthropic";
import { createClient } from "@/lib/supabase/server";
import { TAGGING_PROMPT, TagsSchema } from "@/lib/tagging";
import { categoryOf } from "@/lib/taxonomy";

// POST { image_path } → tags for the uploaded photo.
export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Not signed in" }, { status: 401 });

  const { image_path } = await request.json();
  if (typeof image_path !== "string" || !image_path.startsWith(`${user.id}/`)) {
    return NextResponse.json({ error: "Invalid image path" }, { status: 400 });
  }

  const { data: file, error: downloadError } = await supabase.storage
    .from("items")
    .download(image_path);
  if (downloadError || !file) {
    return NextResponse.json({ error: "Photo not found" }, { status: 404 });
  }
  const imageData = Buffer.from(await file.arrayBuffer()).toString("base64");

  try {
    const response = await anthropic.messages.parse({
      model: "claude-haiku-5-5",
      max_tokens: 4000,
      output_config: { effort: "low", format: zodOutputFormat(TagsSchema) },
      system: TAGGING_PROMPT,
      messages: [
        {
          role: "user",
          content: [
            {
              type: "image",
              source: { type: "base64", media_type: "image/jpeg", data: imageData },
            },
            { type: "text", text: "Tag this item." },
          ],
        },
      ],
    });

    const tags = response.parsed_output;
    if (response.stop_reason === "refusal" || !tags) {
      return NextResponse.json({ error: "Couldn't read this photo" }, { status: 502 });
    }

    // The subcategory is the more specific guess; keep the category consistent with it.
    tags.category = categoryOf(tags.subcategory) ?? tags.category;
    return NextResponse.json(tags);
  } catch (error) {
    if (error instanceof Anthropic.RateLimitError) {
      return NextResponse.json({ error: "Too many photos at once. Try again shortly." }, { status: 429 });
    }
    // API errors, or output that didn't match the schema.
    console.error("Tagging failed:", error);
    return NextResponse.json({ error: "Tagging failed" }, { status: 502 });
  }
}
