const http = require("node:http");
const { URLSearchParams } = require("node:url");
const { handleUssd } = require("./ussd");

const PORT = Number(process.env.PORT || 3000);

const server = http.createServer(async (req, res) => {
  if (req.method !== "POST" || req.url !== "/ussd") {
    res.writeHead(404, { "Content-Type": "text/plain" });
    res.end("Not found. POST to /ussd");
    return;
  }

  let raw = "";
  req.on("data", chunk => {
    raw += chunk;
    if (raw.length > 8192) req.destroy();
  });
  req.on("end", () => {
    const fields = Object.fromEntries(new URLSearchParams(raw));
    const reply = handleUssd(fields);
    res.writeHead(200, { "Content-Type": "text/plain; charset=utf-8" });
    res.end(reply);
  });
});

server.listen(PORT, "0.0.0.0", () => {
  console.log(`AquaResilience USSD demo listening on http://localhost:${PORT}/ussd`);
});
