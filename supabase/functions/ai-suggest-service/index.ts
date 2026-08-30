const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

type CatalogItem = {
  id: string;
  name: string;
  nameEn: string;
  sectionId: string;
  sectionTitle: string;
};

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });

  try {
    const body = await req.json();
    const text = typeof body.text === "string" ? body.text.trim() : "";
    const imageBase64 = typeof body.image_base64 === "string" ? body.image_base64 : "";
    const mime = typeof body.mime === "string" ? body.mime : "image/jpeg";
    const catalog: CatalogItem[] = Array.isArray(body.catalog) ? body.catalog : [];

    if ((!text && !imageBase64) || catalog.length === 0) {
      return new Response(JSON.stringify({ category_ids: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY");
    if (!GEMINI_API_KEY) {
      return new Response(JSON.stringify({ category_ids: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const catalogText = catalog
      .map((c) => `${c.id} | ${c.sectionTitle} > ${c.name} (${c.nameEn})`)
      .join("\n");

    const parts: Array<Record<string, unknown>> = [
      {
        text:
          `صنّف طلب صيانة إلى أقرب الخدمات المتاحة.\n` +
          `أعد حتى 3 معرفات category_ids من القائمة فقط، الأكثر تطابقاً أولاً.\n` +
          `إذا كان الطلب عاماً فضّل قسم "الخدمات الأكثر طلباً".\n` +
          `وصف العميل: "${text || "بدون نص — اعتمد على الصورة"}"\n\nالخدمات:\n${catalogText}`,
      },
    ];

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: mime.startsWith("image/") ? mime : "image/jpeg",
          data: imageBase64,
        },
      });
    }

    const model = "gemini-flash-lite-latest";
    const aiResp = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": GEMINI_API_KEY,
        },
        body: JSON.stringify({
          systemInstruction: {
            parts: [
              {
                text: "أنت مصنّف خدمات صيانة لشركة مقاولات. اختر فقط من الكتالوج المعطى. لا تقترح طوارئ أو دفاع مدني.",
              },
            ],
          },
          contents: [{ role: "user", parts }],
          tools: [
            {
              functionDeclarations: [
                {
                  name: "suggest_services",
                  description: "أقرب خدمات لصيانة طلب العميل",
                  parameters: {
                    type: "object",
                    properties: {
                      category_ids: {
                        type: "array",
                        items: { type: "string" },
                        description: "معرفات الخدمات من الكتالوج مرتبة من الأفضل",
                      },
                    },
                    required: ["category_ids"],
                  },
                },
              ],
            },
          ],
          toolConfig: {
            functionCallingConfig: {
              mode: "ANY",
              allowedFunctionNames: ["suggest_services"],
            },
          },
        }),
      },
    );

    if (!aiResp.ok) {
      const errText = await aiResp.text();
      console.error("Gemini error:", aiResp.status, errText);
      return new Response(JSON.stringify({ category_ids: [] }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const aiData = await aiResp.json();
    const aiParts = aiData?.candidates?.[0]?.content?.parts ?? [];
    const fnCall = aiParts.find((p: { functionCall?: unknown }) => p.functionCall)?.functionCall;
    const rawIds = Array.isArray(fnCall?.args?.category_ids) ? fnCall.args.category_ids : [];
    const allowed = new Set(catalog.map((c) => c.id));
    const category_ids = rawIds
      .filter((id: unknown) => typeof id === "string" && allowed.has(id))
      .slice(0, 3);

    return new Response(JSON.stringify({ category_ids }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (e) {
    console.error("ai-suggest-service error:", e);
    return new Response(JSON.stringify({ error: String(e), category_ids: [] }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
