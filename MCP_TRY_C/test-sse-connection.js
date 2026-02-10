import EventSource from "eventsource";

class SimpleMCPClient {
  constructor(serverUrl = "http://127.0.0.1:8000") {
    this.serverUrl = serverUrl;
    this.messageId = 0;
    this.pendingRequests = new Map();
  }

  async connect() {
    return new Promise((resolve, reject) => {
      this.eventSource = new EventSource(`${this.serverUrl}/sse`);
      
      this.eventSource.onopen = () => {
        console.log("✅ Connected to MCP server via SSE\n");
        resolve();
      };

      this.eventSource.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          const pending = this.pendingRequests.get(data.id);
          if (pending) {
            this.pendingRequests.delete(data.id);
            if (data.error) {
              pending.reject(new Error(data.error.message));
            } else {
              pending.resolve(data.result);
            }
          }
        } catch (e) {
          console.error("Parse error:", e);
        }
      };

      this.eventSource.onerror = (error) => {
        reject(error);
      };

      setTimeout(() => reject(new Error("Connection timeout")), 5000);
    });
  }

  async request(method, params = {}) {
    this.messageId++;
    const id = this.messageId;

    return new Promise((resolve, reject) => {
      this.pendingRequests.set(id, { resolve, reject });

      const message = {
        jsonrpc: "2.0",
        id,
        method,
        params,
      };

      // Send via SSE (note: this might not work as SSE is unidirectional)
      // FastMCP might use a different mechanism
      console.log("Sending:", message);
      
      setTimeout(() => {
        if (this.pendingRequests.has(id)) {
          this.pendingRequests.delete(id);
          reject(new Error("Request timeout"));
        }
      }, 5000);
    });
  }

  close() {
    if (this.eventSource) {
      this.eventSource.close();
      console.log("\n✓ Disconnected");
    }
  }
}

async function test() {
  const client = new SimpleMCPClient();
  try {
    await client.connect();
    console.log("Connected! SSE is working.");
  } catch (error) {
    console.error("❌ Connection failed:", error.message);
  } finally {
    client.close();
  }
}

test();
