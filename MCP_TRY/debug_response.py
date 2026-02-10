"""Debug the server responses"""
import requests

SERVER_URL = "http://127.0.0.1:8000/mcp"

# Initialize
init_resp = requests.post(
    SERVER_URL,
    json={
        "jsonrpc": "2.0",
        "id": 0,
        "method": "initialize",
        "params": {
            "protocolVersion": "2024-11-05",
            "capabilities": {},
            "clientInfo": {"name": "test", "version": "1.0"}
        }
    },
    headers={
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream"
    }
)

print(f"Init status: {init_resp.status_code}")
print(f"Init headers: {dict(init_resp.headers)}")
session_id = init_resp.headers.get("Mcp-Session-Id")
print(f"Session ID: {session_id}")

# List tools
tools_resp = requests.post(
    SERVER_URL,
    json={"jsonrpc": "2.0", "id": 1, "method": "tools/list"},
    headers={
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Mcp-Session-Id": session_id
    }
)

print(f"\nTools status: {tools_resp.status_code}")
print(f"Tools response text: {tools_resp.text[:500]}")
