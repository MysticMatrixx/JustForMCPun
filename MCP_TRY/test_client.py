"""
Test client for MCP Arithmetic Server
"""
import requests
import json

SERVER_URL = "http://127.0.0.1:8000"

print("Testing MCP Arithmetic Server")
print("=" * 50)

# Test 1: Health check
try:
    response = requests.get(f"{SERVER_URL}/health", timeout=5)
    print(f"✓ Health check: {response.status_code}")
except Exception as e:
    print(f"✗ Health check failed: {e}")

# Test 2: List tools
try:
    response = requests.post(
        f"{SERVER_URL}/",
        json={
            "jsonrpc": "2.0",
            "id": 1,
            "method": "tools/list"
        },
        headers={"Content-Type": "application/json"},
        timeout=5
    )
    if response.status_code == 200:
        data = response.json()
        print(f"✓ Tools available:")
        for tool in data.get("result", {}).get("tools", []):
            print(f"  - {tool['name']}")
    else:
        print(f"✗ Tools list failed: {response.status_code}")
except Exception as e:
    print(f"✗ Tools list error: {e}")

# Test 3: Test addition
try:
    response = requests.post(
        f"{SERVER_URL}/",
        json={
            "jsonrpc": "2.0",
            "id": 2,
            "method": "tools/call",
            "params": {
                "name": "arithmetic_addition",
                "arguments": {"a": 5, "b": 7}
            }
        },
        headers={"Content-Type": "application/json"},
        timeout=5
    )
    if response.status_code == 200:
        data = response.json()
        result = data.get("result", {}).get("content", [{}])[0].get("text")
        print(f"✓ Addition test: 5 + 7 = {result}")
    else:
        print(f"✗ Addition failed: {response.status_code}")
except Exception as e:
    print(f"✗ Addition error: {e}")

# Test 4: Test multiplication
try:
    response = requests.post(
        f"{SERVER_URL}/",
        json={
            "jsonrpc": "2.0",
            "id": 3,
            "method": "tools/call",
            "params": {
                "name": "arithmetic_multiplication",
                "arguments": {"a": 12, "b": 8}
            }
        },
        headers={"Content-Type": "application/json"},
        timeout=5
    )
    if response.status_code == 200:
        data = response.json()
        result = data.get("result", {}).get("content", [{}])[0].get("text")
        print(f"✓ Multiplication test: 12 × 8 = {result}")
    else:
        print(f"✗ Multiplication failed: {response.status_code}")
except Exception as e:
    print(f"✗ Multiplication error: {e}")

print("=" * 50)
print("MCP Server endpoint: http://127.0.0.1:8000/sse")
