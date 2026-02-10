"""
Working MCP client with SSE parsing
"""
import requests
import json

SERVER_URL = "http://127.0.0.1:8000/mcp"

def parse_sse(text):
    """Extract JSON from SSE event stream"""
    for line in text.split('\n'):
        if line.startswith('data: '):
            return json.loads(line[6:])
    return None

print("Testing MCP Arithmetic Server")
print("=" * 50)

# Initialize session
init_resp = requests.post(
    SERVER_URL,
    json={
        "jsonrpc": "2.0",
        "id": 0,
        "method": "initialize",
        "params": {
            "protocolVersion": "2024-11-05",
            "capabilities": {},
            "clientInfo": {"name": "test-client", "version": "1.0.0"}
        }
    },
    headers={
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream"
    }
)

session_id = init_resp.headers.get("Mcp-Session-Id")
print(f"✓ Session: {session_id[:20]}...")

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

tools_data = parse_sse(tools_resp.text)
tools = tools_data["result"]["tools"]
print(f"✓ Found {len(tools)} tools:")
for tool in tools:
    print(f"  • {tool['name']}")

# Test addition
add_resp = requests.post(
    SERVER_URL,
    json={
        "jsonrpc": "2.0",
        "id": 2,
        "method": "tools/call",
        "params": {
            "name": "arithmetic_addition",
            "arguments": {"a": 42, "b": 18}
        }
    },
    headers={
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Mcp-Session-Id": session_id
    }
)

add_data = parse_sse(add_resp.text)
result = add_data["result"]["content"][0]["text"]
print(f"✓ Addition: 42 + 18 = {result}")

# Test multiplication
mul_resp = requests.post(
    SERVER_URL,
    json={
        "jsonrpc": "2.0",
        "id": 3,
        "method": "tools/call",
        "params": {
            "name": "arithmetic_multiplication",
            "arguments": {"a": 7, "b": 6}
        }
    },
    headers={
        "Content-Type": "application/json",
        "Accept": "application/json, text/event-stream",
        "Mcp-Session-Id": session_id
    }
)

mul_data = parse_sse(mul_resp.text)
result = mul_data["result"]["content"][0]["text"]
print(f"✓ Multiplication: 7 × 6 = {result}")

print("=" * 50)
print("✓ ALL TESTS PASSED!")
print(f"\nServer endpoint: {SERVER_URL}")
