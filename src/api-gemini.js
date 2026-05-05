const API_KEY = "AIzaSyDLKBHb18AnL1byQvF6iMSa2B37q3Dk7b8"; 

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

    const data = await res.json();

    console.log("Gemini FULL response:", data); // 🔥 IMPORTANT

    // ✅ SAFER EXTRACTION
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