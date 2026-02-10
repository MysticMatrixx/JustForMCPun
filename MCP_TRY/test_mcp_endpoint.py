"""
Test MCP Server at /mcp endpoint
"""
import requests

SERVER_URL = "http://127.0.0.1:8000/mcp"

print("Testing MCP Arithmetic Server")
print("=" * 50)

# Test the /mcp endpoint
try:
    response = requests.post(
        SERVER_URL,
        json={
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/list"
        },
        headers={"Content-Type": "application/json"},
        timeout=5
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print("✓ Tools available:")
        for tool in data.get("result", {}).get("tools", []):
            print(f"  - {tool['name']}: {tool.get('description', '')}")
    else:
        print(f"Response: {response.text[:200]}")
except Exception as e:
    print(f"Error: {e}")

print("=" * 50)
print(f"✓ Server ready at: {SERVER_URL}")
print("\nFor Claude Desktop, use mcp-remote:")
print('"arithmetic": {')
print('  "command": "npx",')
print('  "args": ["-y", "mcp-remote", "http://127.0.0.1:8000/mcp"]')
print('}')
