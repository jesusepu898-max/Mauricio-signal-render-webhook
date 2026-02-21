require("dotenv").config();
const express = require("express");
const axios = require("axios");

const app = express();

// 🔥 IMPORTANTE: aceptar texto plano Y JSON
app.use(express.json());
app.use(express.text());

app.get("/", (req, res) => {
  res.status(200).send("OK - Sr Yotutuber Signals Webhook");
});

app.post("/webhook", async (req, res) => {
  try {
    let text;

    // Si viene como JSON con alert_message
    if (req.body && typeof req.body === "object" && req.body.alert_message) {
      text = String(req.body.alert_message);
    }
    // Si viene como texto plano
    else if (typeof req.body === "string") {
      text = req.body;
    }
    // fallback
    else {
      text = JSON.stringify(req.body);
    }

    await axios.post(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        chat_id: process.env.TELEGRAM_CHAT_ID,
        message_thread_id: Number(process.env.TELEGRAM_THREAD_ID),
        text: text
      }
    );

    res.status(200).send("OK");
  } catch (err) {
    console.error("Webhook error:", err?.response?.data || err.message);
    res.status(500).send("ERROR");
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Listening on port", PORT));
