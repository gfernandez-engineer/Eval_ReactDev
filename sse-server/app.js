const http = require("http");
const PORT = process.env.PORT || 3002;

let clients = [];

function sendEvent(client, data) {
  client.res.write(`data: ${JSON.stringify(data)}

`);
}

const server = http.createServer((req, res) => {
  if (req.url === "/events") {
    res.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "*",
    });

    const clientId = Date.now();
    const newClient = { id: clientId, res };
    clients.push(newClient);

    res.write(`event: ping
`);
    res.write(`data: {"ts": ${Date.now()} }

`);

    req.on("close", () => {
      clients = clients.filter((c) => c.id !== clientId);
    });
  } else if (req.url === "/health") {
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/json");
    res.end(JSON.stringify({ status: "ok" }));
  } else {
    res.statusCode = 404;
    res.end("Not found");
  }
});

const N = parseInt(process.env.EMIT_INTERVAL_MS || "3000", 10);
setInterval(() => {
  const payload = {
    type: "product-updated",
    at: new Date().toISOString(),
  };
  clients.forEach((c) => sendEvent(c, payload));
}, N);

server.listen(PORT, () => {
  console.log(`SSE server listening on ${PORT}`);
});
