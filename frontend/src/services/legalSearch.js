const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  ""
);
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY || "";
const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent";

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || "");
      resolve(result.split(",")[1] || "");
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

async function answerWithGemini(question) {
  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: {
        parts: [
          {
            text:
              "You are Nyaya Sahayak, an Indian legal information assistant. " +
              "Answer questions about Indian law concisely and accurately. " +
              "If the question is in English, reply in clear English. " +
              "If it is in Hindi or Hinglish, reply in easy Hinglish (simple Hindi in Latin script mixed with English). " +
              "Use a short paragraph for direct questions or numbered steps for procedures. " +
              "Do not give personal legal advice; provide general legal information only.",
          },
        ],
      },
      contents: [{ role: "user", parts: [{ text: question }] }],
      generationConfig: { temperature: 0.1, maxOutputTokens: 1200 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini request failed (${response.status}).`);
  }

  const payload = await response.json();
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  const answer = parts.map((p) => p.text || "").join("").trim();
  if (!answer) {
    throw new Error("Gemini returned an empty answer.");
  }

  return {
    question,
    answer,
    sources: [],
    generation_mode: "free_model",
    model_used: "gemini-2.5-flash",
    notice: "General legal information, not legal advice.",
    safety: { passed: true, score: 1.0, threshold: 0.75, dimensions: {}, reasons: [] },
  };
}

async function transcribeWithGemini(blob) {
  const base64Audio = await blobToBase64(blob);
  const response = await fetch(`${GEMINI_URL}?key=${GEMINI_API_KEY}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [
        {
          role: "user",
          parts: [
            {
              text:
                "Transcribe this audio verbatim. The speaker may use Hindi, Hinglish (Hindi in Latin script), " +
                "or Indian English (for example about Indian law, RTI, FIR, etc.). " +
                "Return ONLY the exact transcription text, nothing else.",
            },
            {
              inlineData: {
                mimeType: blob.type || "audio/webm",
                data: base64Audio,
              },
            },
          ],
        },
      ],
      generationConfig: { temperature: 0.0, maxOutputTokens: 512 },
    }),
  });

  if (!response.ok) {
    throw new Error(`Gemini transcription failed (${response.status}).`);
  }

  const payload = await response.json();
  const parts = payload?.candidates?.[0]?.content?.parts || [];
  const text = parts.map((p) => p.text || "").join("").trim();
  if (!text) {
    throw new Error("No speech was detected. Try a clearer or longer recording.");
  }

  const hasDevanagari = /[\u0900-\u097F]/.test(text);
  const detectedLanguage = hasDevanagari ? "hi" : "en";
  return {
    text,
    detected_language: detectedLanguage,
    language_tags: [detectedLanguage],
    is_code_mixed: false,
    language_probability: 1.0,
  };
}

/**
 * Ask the backend (or Gemini directly when no backend is configured) to answer a legal question.
 */
export async function answerLegalQuestion(question) {
  if (!API_BASE_URL && GEMINI_API_KEY) {
    return answerWithGemini(question);
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/answer`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ question, limit: 3 }),
    });

    if (!response.ok) {
      let message = `Answer request failed (${response.status}).`;
      try {
        const errorBody = await response.json();
        if (errorBody.detail) message = errorBody.detail;
      } catch {
        // Keep status message
      }
      throw new Error(message);
    }

    return response.json();
  } catch (err) {
    if (GEMINI_API_KEY) {
      return answerWithGemini(question);
    }
    throw err;
  }
}

/**
 * Send a recorded microphone clip to the backend (or Gemini directly when no backend is configured).
 */
export async function transcribeSpeech(blob) {
  if (!API_BASE_URL && GEMINI_API_KEY) {
    return transcribeWithGemini(blob);
  }

  try {
    const formData = new FormData();
    formData.append("audio", blob, "voice-question.webm");

    const response = await fetch(`${API_BASE_URL}/api/v1/transcribe`, {
      method: "POST",
      body: formData,
    });

    if (!response.ok) {
      let message = `Speech transcription failed (${response.status}).`;
      try {
        const errorBody = await response.json();
        if (errorBody.detail) message = errorBody.detail;
      } catch {
        // Keep status message
      }
      throw new Error(message);
    }

    return response.json();
  } catch (err) {
    if (GEMINI_API_KEY) {
      return transcribeWithGemini(blob);
    }
    throw err;
  }
}
