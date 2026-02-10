import fetch from "node-fetch";

class MCPClient {
  constructor(serverUrl = "http://127.0.0.1:8000/mcp") {
    this.serverUrl = serverUrl;
    this.sessionId = null;
    this.requestId = 0;
  }

  async parseSSE(response) {
    const text = await response.text();
    const lines = text.split("\n");
    const dataLines = lines.filter(l => l.startsWith("data: "));
    if (dataLines.length === 0) return null;
    
    // Get last data line (final result)
    const lastData = dataLines[dataLines.length - 1];
    return JSON.parse(lastData.substring(6));
  }

  async initialize() {
    const response = await fetch(this.serverUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream"
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: 0,
        method: "initialize",
        params: {
          protocolVersion: "2024-11-05",
          capabilities: {},
          clientInfo: { name: "node-client", version: "1.0.0" }
        }
      })
    });

    this.sessionId = response.headers.get("mcp-session-id");
    if (!this.sessionId) throw new Error("No session ID");
    console.log("✅ Connected");
  }

  async request(method, params = {}) {
    this.requestId++;
    const response = await fetch(this.serverUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Mcp-Session-Id": this.sessionId
      },
      body: JSON.stringify({
        jsonrpc: "2.0",
        id: this.requestId,
        method,
        params
      })
    });

    const data = await this.parseSSE(response);
    if (data.error) throw new Error(data.error.message);
    return data.result;
  }

  async listTools() {
    const result = await this.request("tools/list");
    console.log("\n📋 Available tools:");
    result.tools.forEach(t => console.log(`  • ${t.name}: ${t.description}`));
    return result.tools;
  }

  async callTool(name, args) {
    console.log(`\n🔧 ${name}(${JSON.stringify(args)})`);
    const result = await this.request("tools/call", { name, arguments: args });
    const text = result.content[0]?.text;
    console.log(`   Result: ${text}`);
    return result;
  }
}

async function main() {
  const client = new MCPClient();
  await client.initialize();
  await client.listTools();
  await client.callTool("arithmetic_addition", { a: 5, b: 3 });
  await client.callTool("arithmetic_multiplication", { a: 4, b: 7 });
  console.log("\n✅ Tests complete!");
}

main().catch(console.error);
