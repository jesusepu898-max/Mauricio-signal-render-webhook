require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();
app.use(express.json({ limit: "1mb" }));

// Health check (para ver que el servicio vive)
app.get("/", (req, res) => {
  res.status(200).send("OK - Sr Yotutuber Signals Webhook");
});

// TradingView -> aquí pega el webhook
app.post("/webhook", async (req, res) => {
  try {
    // TradingView mandará esto cuando uses {{alert_message}}
    const text = req.body?.alert_message
      ? String(req.body.alert_message)
      : JSON.stringify(req.body);

    // Enviar al topic "Señales"
    await axios.post(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        chat_id: process.env.TELEGRAM_CHAT_ID,
        message_thread_id: Number(process.env.TELEGRAM_THREAD_ID),
        text
      }
    );

    res.status(200).send("OK");
  } catch (err) {
    console.error("Webhook error:", err?.response?.data || err.message);
    res.status(500).send("ERROR");
  }
});

// Render usa PORT del entorno
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Listening on port", PORT));