require("dotenv").config();

const cors = require("cors");
const express = require("express");
const mongoose = require("mongoose");
const authRouter = require("./routes/auth");
const ordersRouter = require("./routes/orders");

const app = express();
const port = process.env.PORT || 4000;

app.use(cors({
  origin: true
}));
app.use(express.json({ limit: "1mb" }));

function createFallbackReply(message) {
  const normalized = message.toLowerCase();

  if (
    normalized.includes("name") ||
    normalized.includes("restaurant") ||
    normalized.includes("resturant") ||
    normalized.includes("branch") ||
    normalized.includes("called")
  ) {
    return "Our restaurant is The Golden Plate. The main kitchen shown on this site is at 12 Golden Plate Avenue, Victoria Island, Lagos.";
  }

  if (normalized.includes("address") || normalized.includes("where") || normalized.includes("located")) {
    return "The Golden Plate is located at 12 Golden Plate Avenue, off Adeola Odeku Street, Victoria Island, Lagos.";
  }

  if (
    normalized.includes("lunch") ||
    normalized.includes("launch") ||
    normalized.includes("lauch") ||
    normalized.includes("recommend") ||
    normalized.includes("suggest") ||
    normalized.includes("choose") ||
    normalized.includes("today")
  ) {
    return "For lunch, I recommend Fried Rice if you want something filling and easy, Chicken & Chips if you want comfort food, or Spaghetti if you want a lighter plate. My top pick today is Fried Rice with grilled chicken.";
  }

  if (normalized.includes("menu") || normalized.includes("recommend") || normalized.includes("eat")) {
    return "Our signature dishes include party jollof, grilled chicken, fried rice, pasta bowls, and desserts. If you want, I can help you choose something for lunch, dinner, or a family order.";
  }

  if (normalized.includes("hour") || normalized.includes("open") || normalized.includes("close")) {
    return "We are ready to serve you daily with fresh meals and fast service. If you want exact hours for your location, I can help you find the nearest branch.";
  }

  if (normalized.includes("deliver") || normalized.includes("delivery") || normalized.includes("location")) {
    return "We deliver around Victoria Island, Lekki Phase 1, Ikoyi, Oniru, Marina, and Surulere. Share your exact area and I can help you choose delivery or pickup.";
  }

  if (normalized.includes("order") || normalized.includes("buy")) {
    return "You can place an order from the menu or ask me for a recommendation based on your cravings, budget, or group size.";
  }

  return "I can help with menu suggestions, opening hours, delivery details, and ordering questions for The Golden Plate. What would you like to know?";
}

app.get("/api/health", (req, res) => {
  res.json({
    ok: true,
    database: mongoose.connection.readyState === 1 ? "connected" : "connecting"
  });
});

app.use("/api/auth", authRouter);
app.use("/api/orders", ordersRouter);

app.post("/api/chat", async (req, res, next) => {
  try {
    const message = String(req.body?.message || "").trim();

    if (!message) {
      return res.status(400).json({ reply: "Please type a question so I can help you." });
    }

    if (process.env.OPENAI_API_KEY) {
      const response = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          temperature: 0.7,
          max_tokens: 220,
          messages: [
            {
              role: "system",
              content: "You are the friendly AI concierge for The Golden Plate restaurant. Answer briefly, clearly, and professionally about the menu, pricing, delivery, opening hours, and ordering. Keep replies warm and helpful."
            },
            {
              role: "user",
              content: message
            }
          ]
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error?.message || "OpenAI request failed");
      }

      const reply = data.choices?.[0]?.message?.content?.trim();
      return res.json({ reply: reply || createFallbackReply(message) });
    }

    return res.json({ reply: createFallbackReply(message) });
  } catch (error) {
    next(error);
  }
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(error.status || 500).json({
    message: error.message || "Server error"
  });
});

async function start() {
  if (process.env.MONGODB_URI) {
    try {
      await mongoose.connect(process.env.MONGODB_URI);
      console.log("MongoDB connected");
    } catch (error) {
      console.warn("MongoDB connection failed, continuing without database:", error.message);
    }
  } else {
    console.warn("MONGODB_URI not set; continuing without database for the chat endpoint.");
  }

  app.listen(port, () => {
    console.log(`Golden Plate API running on http://localhost:${port}`);
  });
}

start().catch((error) => {
  console.error(error);
  process.exit(1);
});
