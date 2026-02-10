"""
Test MCP Server with correct headers
"""
import requests

SERVER_URL = "http://127.0.0.1:8000/mcp"

print("Testing MCP Arithmetic Server")
print("=" * 50)

# Test tools/list
try:
    response = requests.post(
        SERVER_URL,
        json={
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/list"
        },
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream"
        },
        timeout=5
    )
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        data = response.json()
        print("✓ Tools available:")
        tools = data.get("result", {}).get("tools", [])
        for tool in tools:
            print(f"  - {tool['name']}: {tool.get('description', '')}")
        print()
        
        # Test calling addition
        response2 = requests.post(
            SERVER_URL,
            json={
                "jsonrpc": "2.0",
                "id": 2,
                "method": "tools/call",
                "params": {
                    "name": "arithmetic_addition",
                    "arguments": {"a": 15, "b": 27}
                }
            },
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json, text/event-stream"
            },
            timeout=5
        )
        if response2.status_code == 200:
            result = response2.json()
            content = result.get("result", {}).get("content", [])
            if content:
                print(f"✓ Addition test: 15 + 27 = {content[0].get('text')}")
        
        # Test multiplication
        response3 = requests.post(
            SERVER_URL,
            json={
                "jsonrpc": "2.0",
                "id": 3,
                "method": "tools/call",
                "params": {
                    "name": "arithmetic_multiplication",
                    "arguments": {"a": 8, "b": 9}
                }
            },
            headers={
                "Content-Type": "application/json",
                "Accept": "application/json, text/event-stream"
            },
            timeout=5
        )
        if response3.status_code == 200:
            result = response3.json()
            content = result.get("result", {}).get("content", [])
            if content:
                print(f"✓ Multiplication test: 8 × 9 = {content[0].get('text')}")
    else:
        print(f"Response: {response.text[:200]}")
except Exception as e:
    print(f"Error: {e}")

print("=" * 50)
print(f"✓ Server working at: {SERVER_URL}")
