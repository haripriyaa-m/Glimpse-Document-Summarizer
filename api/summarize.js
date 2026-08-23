const MODEL = "gemini-3.6-flash";

const LENGTH_GUIDE = {
  short: "3-4 sentences",
  medium: "6-8 sentences",
  long: "10-14 sentences",
};

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    res.status(500).json({
      error:
        "GEMINI_API_KEY is not set on the server. Add it in your Vercel project's Environment Variables and redeploy.",
    });
    return;
  }

  try {
    const { text, imageBase64, mimeType, length } = req.body || {};
    const lengthDesc = LENGTH_GUIDE[length] || LENGTH_GUIDE.short;

    const instruction =
      `You are a precise document summarizer. Read the provided content and respond with ONLY a JSON object ` +
      `with two fields: "summary" (a clear, well-written summary in ${lengthDesc}, capturing the main ideas ` +
      `and concrete facts, written in your own words — not copied sentences) and "keyTerms" (an array of 5-8 ` +
      `short key terms or topics from the content). Do not include any text outside the JSON object.`;

    let parts;
    if (imageBase64) {
      parts = [
        { text: instruction },
        { inline_data: { mime_type: mimeType || "image/jpeg", data: imageBase64 } },
      ];
    } else if (text) {
      parts = [{ text: instruction + "\n\nDocument content:\n" + text.slice(0, 30000) }];
    } else {
      res.status(400).json({ error: "No text or image provided." });
      return;
    }

    const apiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts }],
          generationConfig: {
            response_mime_type: "application/json",
            temperature: 0.4,
          },
        }),
      }
    );

    if (!apiRes.ok) {
      const errBody = await apiRes.text();
      throw new Error(`Gemini API error (${apiRes.status}): ${errBody.slice(0, 300)}`);
    }

    const data = await apiRes.json();
    const raw = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned);

    if (!parsed.summary) throw new Error("Model returned an unexpected response shape.");

    res.status(200).json({
      summary: parsed.summary,
      keyTerms: Array.isArray(parsed.keyTerms) ? parsed.keyTerms : [],
    });
  } catch (err) {
    res.status(500).json({ error: err.message || "Summarization failed." });
  }
};


 
   
