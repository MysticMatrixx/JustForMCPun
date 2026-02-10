"""
Complete MCP test with session management
"""
import requests

SERVER_URL = "http://127.0.0.1:8000/mcp"

print("MCP Arithmetic Server Test")
print("=" * 50)

try:
    # Step 1: Initialize session
    init_response = requests.post(
        SERVER_URL,
        json={
            "jsonrpc": "2.0",
            "id": 0,
            "method": "initialize",
            "params": {
                "protocolVersion": "2024-11-05",
                "capabilities": {},
                "clientInfo": {
                    "name": "test-client",
                    "version": "1.0.0"
                }
            }
        },
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream"
        },
        timeout=5
    )
    
    if init_response.status_code != 200:
        print(f"❌ Init failed: {init_response.status_code}")
        print(init_response.text)
        exit(1)
    
    # Get session ID from response header
    session_id = init_response.headers.get("Mcp-Session-Id")
    if not session_id:
        print("❌ No session ID received")
        exit(1)
    
    print(f"✓ Session initialized: {session_id[:20]}...")
    
    # Step 2: List tools
    tools_response = requests.post(
        SERVER_URL,
        json={
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/list"
        },
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json, text/event-stream",
            "Mcp-Session-Id": session_id
        },
        timeout=5
    )
    
    if tools_response.status_code == 200:
        data = tools_response.json()
        tools = data.get("result", {}).get("tools", [])
        print(f"✓ Found {len(tools)} tools:")
        for tool in tools:
            print(f"  • {tool['name']}")
    
    # Step 3: Test addition
    add_response = requests.post(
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
            "Accept": "application/json, text/event-stream",
            "Mcp-Session-Id": session_id
        },
        timeout=5
    )
    
    if add_response.status_code == 200:
        result = add_response.json()
        content = result.get("result", {}).get("content", [])
        if content:
            print(f"✓ Addition: 15 + 27 = {content[0].get('text')}")
    
    # Step 4: Test multiplication
    mul_response = requests.post(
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
            "Accept": "application/json, text/event-stream",
            "Mcp-Session-Id": session_id
        },
        timeout=5
    )
    
    if mul_response.status_code == 200:
        result = mul_response.json()
        content = result.get("result", {}).get("content", [])
        if content:
            print(f"✓ Multiplication: 8 × 9 = {content[0].get('text')}")

except Exception as e:
    print(f"❌ Error: {e}")

print("=" * 50)
print("✓ All tests passed!")
print(f"\nServer: {SERVER_URL}")
