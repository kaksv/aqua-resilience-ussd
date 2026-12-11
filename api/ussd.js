const { handleUssd } = require("../ussd");

module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    res.status(405).send("END Use POST for USSD callbacks.");
    return;
  }

  try {
    let body = req.body || {};
    if (typeof body === "string") {
      body = Object.fromEntries(new URLSearchParams(body));
    } else if (Buffer.isBuffer(body)) {
      body = Object.fromEntries(new URLSearchParams(body.toString("utf8")));
    }
    const reply = handleUssd({
      text: body.text || "",
      phoneNumber: body.phoneNumber || ""
    });
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send(reply);
  } catch (error) {
    console.error("USSD callback error:", error.message);
    res.setHeader("Content-Type", "text/plain; charset=utf-8");
    res.status(200).send("END Sorry, the service is temporarily unavailable. Please try again.");
  }
};
