const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

export const sendMessageToGemini = async (message) => {
  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [{ text: message }],
            },
          ],
        }),
      }
    );

    // Check API errors
    if (!res.ok) {
      const errorData = await res.json();
      console.error("Gemini Error:", errorData);

      return `⚠️ Gemini Error: ${
        errorData?.error?.message || "Unknown error"
      }`;
    }

    const data = await res.json();

    console.log("Gemini Response:", data);

    if (
      data &&
      data.candidates &&
      data.candidates.length > 0 &&
      data.candidates[0].content &&
      data.candidates[0].content.parts &&
      data.candidates[0].content.parts.length > 0
    ) {
      return data.candidates[0].content.parts[0].text;
    }

    return "⚠️ No response from AI";
  } catch (err) {
    console.error("Gemini API error:", err);
    return "❌ Error getting response";
  }
};