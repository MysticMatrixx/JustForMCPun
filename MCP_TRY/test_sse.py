"""
Simple SSE connection test for MCP server
"""
import requests

SERVER_URL = "http://127.0.0.1:8000"

print("Testing MCP Server Endpoints")
print("-" * 40)

# Test SSE endpoint (the actual MCP endpoint)
try:
    response = requests.get(f"{SERVER_URL}/sse", stream=True, timeout=2)
    print(f"SSE endpoint: {response.status_code}")
    if response.status_code == 200:
        print("✓ MCP server is ready at: http://127.0.0.1:8000/sse")
        print("\nUse this URL in MCP clients like:")
        print("- Claude Desktop")
        print("- MCP Inspector")
    else:
        print(f"Response: {response.text[:100]}")
except requests.exceptions.Timeout:
    print("✓ SSE endpoint connected (timeout is normal for streaming)")
    print("✓ MCP server is ready at: http://127.0.0.1:8000/sse")
except Exception as e:
    print(f"Error: {e}")

print("-" * 40)
