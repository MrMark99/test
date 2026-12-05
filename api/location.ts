export default async function handler(req: any, res: any) {
    if (req.method !== "POST") {
        return res.status(405).json({ error: "Method not allowed" });
    }

    const botToken = process.env.BOT_TOKEN;
    const chatId = process.env.CHAT_ID;
    if (!botToken || !chatId) {
        return res.status(500).json({ error: "Missing BOT_TOKEN or CHAT_ID" });
    }

    const { latitude, longitude, accuracy, timestamp, userAgent } = req.body ?? {};
    if (typeof latitude !== "number" || typeof longitude !== "number") {
        return res.status(400).json({ error: "Invalid coordinates" });
    }

    const mapLink = `https://maps.google.com/?q=${latitude},${longitude}`;
    const text = [
        "📍 Geolocation",
        `Lat: ${latitude}`,
        `Lon: ${longitude}`,
        `Accuracy: ${typeof accuracy === "number" ? Math.round(accuracy) : "N/A"} m`,
        `Time: ${typeof timestamp === "string" ? timestamp : new Date().toISOString()}`,
        `UA: ${typeof userAgent === "string" ? userAgent.slice(0, 140) : "Unknown"}`,
        `Map: ${mapLink}`,
    ].join("\n");

    const tgResp = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: chatId, text }),
    });

    if (!tgResp.ok) {
        return res.status(502).json({ error: "Telegram API error" });
    }

    return res.status(200).json({ ok: true });
}