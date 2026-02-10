import fetch from "node-fetch";

class MCPClient {
  constructor(id, url = "http://127.0.0.1:8000/mcp") {
    this.id = id;
    this.url = url;
    this.sessionId = null;
    this.reqId = 0;
  }

  async parseSSE(response) {
    const text = await response.text();
    const data = text.split("\n").filter(l => l.startsWith("data: ")).pop();
    return JSON.parse(data.substring(6));
  }

  async init() {
    const r = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream" },
      body: JSON.stringify({
        jsonrpc: "2.0", id: 0, method: "initialize",
        params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: `client-${this.id}`, version: "1.0.0" }}
      })
    });
    this.sessionId = r.headers.get("mcp-session-id");
    console.log(`[Client ${this.id}] Connected`);
  }

  async request(method, params = {}) {
    const r = await fetch(this.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "Mcp-Session-Id": this.sessionId },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++this.reqId, method, params })
    });
    const data = await this.parseSSE(r);
    return data.result;
  }

  async call(name, args) {
    const result = await this.request("tools/call", { name, arguments: args });
    console.log(`[Client ${this.id}] ${name}(${JSON.stringify(args)}) = ${result.content[0]?.text}`);
  }
}

async function test() {
  const clients = [1, 2, 3].map(i => new MCPClient(i));

  console.log("\n--- Initialize 3 clients ---");
  await Promise.all(clients.map(c => c.init()));

  console.log("\n--- Concurrent additions ---");
  await Promise.all(clients.map((c, i) => c.call("arithmetic_addition", { a: (i+1)*10, b: (i+1)*5 })));

  console.log("\n--- Sequential multiplications ---");
  for (const c of clients) await c.call("arithmetic_multiplication", { a: c.id*2, b: c.id*3 });

  console.log("\n✅ All tests passed!\n");
}

test().catch(console.error);
