import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import axios from "axios";
import path from "path";
import fs from "fs";

dotenv.config({
  path: path.resolve("backend/.env"),
});

const app = express();
app.use(cors());
app.use(express.json());

// ✅ FILE PATH
const FILE = path.join(process.cwd(), "backend", "chats.json");

// ✅ Helper: read chats
const readChats = () => {
  if (!fs.existsSync(FILE)) {
    fs.writeFileSync(FILE, "[]");
  }
  const data = fs.readFileSync(FILE, "utf-8");
  return data ? JSON.parse(data) : [];
};

// ✅ Helper: write chats
const writeChats = (data) => {
  fs.writeFileSync(FILE, JSON.stringify(data, null, 2));
};

// ✅ TEST
app.get("/", (req, res) => {
  res.send("Backend working ✅");
});

// ✅ SAVE CHAT
app.post("/save-chat", (req, res) => {
  try {
    const chats = readChats();

    const newChat = {
      id: Date.now(),
      ...req.body,
    };

    chats.push(newChat);
    writeChats(chats);

    console.log("✅ Chat saved");

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Save error:", err);
    res.status(500).json({ error: "Failed to save" });
  }
});

// ✅ GET CHATS
app.get("/get-chats", (req, res) => {
  try {
    const chats = readChats();
    res.json(chats);
  } catch (err) {
    console.error("❌ Read error:", err);
    res.status(500).json({ error: "Failed to read chats" });
  }
});

// ✅ DELETE ONE CHAT
app.delete("/delete-chat/:id", (req, res) => {
  try {
    const chats = readChats();
    const filtered = chats.filter(
      (chat) => chat.id != req.params.id
    );

    writeChats(filtered);

    console.log("🗑️ One chat deleted");

    res.json({ success: true });
  } catch (err) {
    console.error("❌ Delete error:", err);
    res.status(500).json({ error: "Failed to delete" });
  }
});

// ✅ CLEAR ALL
app.delete("/clear-chats", (req, res) => {
  try {
    writeChats([]);
    console.log("🗑️ All chats cleared");
    res.json({ success: true });
  } catch (err) {
    console.error("❌ Clear error:", err);
    res.status(500).json({ error: "Failed to clear" });
  }
});

// ✅ GEMINI
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${process.env.GEMINI_API_KEY}`,
      {
        contents: [
          {
            role: "user",
            parts: [{ text: message }],
          },
        ],
      }
    );

    const reply =
      response.data?.candidates?.[0]?.content?.parts?.[0]?.text;

    res.json({ reply });
  } catch (err) {
    console.error("❌ Gemini error:", err.response?.data || err.message);
    res.status(500).json({ error: "Gemini failed" });
  }
});

// ✅ START
app.listen(5000, () => {
  console.log("🚀 Server running on http://localhost:5000");
});