# MCP Arithmetic Server

A simple MCP server providing arithmetic operations via HTTP streaming transport.

## Setup

1. Install dependencies:
```bash
pip install -r requirements.txt
```

2. Run the server:
```bash
python mcp_arithmetic_server.py
```

The server will start on `http://localhost:8000`

## Available Tools

- **arithmetic_addition(a, b)**: Add two numbers
- **arithmetic_multiplication(a, b)**: Multiply two numbers

## Testing with MCP Inspector

1. Install MCP Inspector:
```bash
npx @modelcontextprotocol/inspector
```

2. Connect to: `http://localhost:8000/sse`

## Configuration for Claude Desktop

Add to your Claude Desktop config file:

**macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
**Windows**: `%APPDATA%/Claude/claude_desktop_config.json`

```json
{
  "mcpServers": {
    "arithmetic": {
      "url": "http://localhost:8000/sse"
    }
  }
}
```

## Example Usage

Once connected, you can:
- Ask Claude to "add 5 and 7"
- Ask Claude to "multiply 12 and 8"
