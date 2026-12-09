const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || "").replace(
  /\/+$/,
  ""
);

/**
 * Ask the backend to answer a legal question using retrieved FAQ evidence.
 * Uses VITE_API_BASE_URL in production or relative URL via Vite proxy in dev.
 */
export async function answerLegalQuestion(question) {
  const response = await fetch(`${API_BASE_URL}/api/v1/answer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question, limit: 3 }),
  });

  // Convert API/network failures into readable errors for the chat screen.
  if (!response.ok) {
    let message = `Answer request failed (${response.status}).`;
    try {
      const errorBody = await response.json();
      if (errorBody.detail) message = errorBody.detail;
    } catch {
      // Keep the status message when the server does not return JSON.
    }
    throw new Error(message);
  }

  return response.json();
}

/**
 * Send a recorded microphone clip to the backend's local Whisper model.
 */
export async function transcribeSpeech(blob) {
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
      // Keep the status message when the server does not return JSON.
    }
    throw new Error(message);
  }

  return response.json();
}
