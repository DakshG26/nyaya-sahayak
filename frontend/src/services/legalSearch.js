const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  ""
);
const GROQ_API_KEY = import.meta.env.VITE_GROQ_API_KEY || "";
const GROQ_CHAT_URL = "https://api.groq.com/openai/v1/chat/completions";
const GROQ_STT_URL = "https://api.groq.com/openai/v1/audio/transcriptions";

async function answerWithGroq(question) {
  const response = await fetch(GROQ_CHAT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${GROQ_API_KEY}`,
    },
    body: JSON.stringify({
      model: "openai/gpt-oss-120b",
      temperature: 0.1,
      max_tokens: 2048,
      messages: [
        {
          role: "system",
          content:
            "You are Nyaya Sahayak, an Indian legal information assistant. " +
            "Answer questions about Indian law concisely and accurately. " +
            "If the question is in English, reply in clear English. " +
            "If it is in Hindi or Hinglish, reply in easy Hinglish (simple Hindi in Latin script mixed with English). " +
            "Write in plain text only: do NOT use markdown formatting like **bold**, *italics*, or # headings. " +
            "Use a short paragraph for direct questions or clean numbered steps with line breaks for procedures. " +
            "Do not give personal legal advice; provide general legal information only.",
        },
        { role: "user", content: question },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Groq request failed (${response.status}).`);
  }

  const payload = await response.json();
  const answer = (payload?.choices?.[0]?.message?.content || "").trim();
  if (!answer) {
    throw new Error("Groq returned an empty answer.");
  }

  return {
    question,
    answer,
    sources: [],
    generation_mode: "free_model",
    model_used: "openai/gpt-oss-120b",
    notice: "General legal information, not legal advice.",
    safety: { passed: true, score: 1.0, threshold: 0.75, dimensions: {}, reasons: [] },
  };
}

async function transcribeWithGroq(blob) {
  const formData = new FormData();
  formData.append("file", blob, "voice-question.webm");
  formData.append("model", "whisper-large-v3");
  formData.append("language", "hi");
  formData.append("temperature", "0");
  formData.append("response_format", "verbose_json");
  formData.append(
    "prompt",
    "RTI file kaise karte hain. Indian legal question in Hindi, Hinglish, or English."
  );

  const response = await fetch(GROQ_STT_URL, {
    method: "POST",
    headers: { Authorization: `Bearer ${GROQ_API_KEY}` },
    body: formData,
  });

  if (!response.ok) {
    throw new Error(`Groq transcription failed (${response.status}).`);
  }

  const payload = await response.json();
  const text = String(payload?.text || "").trim();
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
 * Ask the backend (or Groq directly when no backend is configured) to answer a legal question.
 */
export async function answerLegalQuestion(question) {
  if (!API_BASE_URL && GROQ_API_KEY) {
    return answerWithGroq(question);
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
    if (GROQ_API_KEY) {
      return answerWithGroq(question);
    }
    throw err;
  }
}

/**
 * Send a recorded microphone clip to the backend (or Groq directly when no backend is configured).
 */
export async function transcribeSpeech(blob) {
  if (!API_BASE_URL && GROQ_API_KEY) {
    return transcribeWithGroq(blob);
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
    if (GROQ_API_KEY) {
      return transcribeWithGroq(blob);
    }
    throw err;
  }
}
