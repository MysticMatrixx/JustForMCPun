import fetch from "node-fetch";
import readline from "readline";

class MCPClient {
  constructor(serverUrl = "http://127.0.0.1:8000/mcp") {
    this.serverUrl = serverUrl;
    this.sessionId = null;
    this.requestId = 0;
    this.tools = [];
  }

  async parseSSE(response) {
    const text = await response.text();
    const dataLines = text.split("\n").filter(l => l.startsWith("data: "));
    if (!dataLines.length) return null;
    return JSON.parse(dataLines[dataLines.length - 1].substring(6));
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
          clientInfo: { name: "interactive-client", version: "1.0.0" }
        }
      })
    });

    this.sessionId = response.headers.get("mcp-session-id");
    if (!this.sessionId) throw new Error("No session ID");
    console.log("✅ Connected\n");
    
    await this.loadTools();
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

  async loadTools() {
    const result = await this.request("tools/list");
    this.tools = result.tools;
    this.displayTools();
  }

  displayTools() {
    console.log("📋 Available tools:");
    this.tools.forEach((t, i) => console.log(`  ${i + 1}. ${t.name}`));
    console.log();
  }

  async callTool(name, args) {
    console.log(`\n🔧 Calling: ${name}`);
    const result = await this.request("tools/call", { name, arguments: args });
    console.log("   Result:", result.content[0]?.text);
    return result;
  }

  startInteractive() {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    
    const prompt = () => {
      rl.question("Commands: list | call <tool> <json> | quit\n> ", async (input) => {
        const [cmd, ...rest] = input.trim().split(" ");

        try {
          if (cmd === "quit" || cmd === "exit") {
            rl.close();
            console.log("\n👋 Goodbye!");
            process.exit(0);
          } else if (cmd === "list") {
            this.displayTools();
            prompt();
          } else if (cmd === "call") {
            const args = JSON.parse(rest.slice(1).join(" ") || "{}");
            await this.callTool(rest[0], args);
            prompt();
          } else {
            console.log("Unknown command\n");
            prompt();
          }
        } catch (e) {
          console.error("Error:", e.message, "\n");
          prompt();
        }
      });
    };

    console.log("💡 Examples:");
    console.log('  call arithmetic_addition {"a": 5, "b": 3}');
    console.log('  call arithmetic_multiplication {"a": 4, "b": 7}\n');
    prompt();
  }
}

const client = new MCPClient();
client.initialize()
  .then(() => client.startInteractive())
  .catch(e => { console.error("Failed:", e.message); process.exit(1); });
