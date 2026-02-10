# MCP HTTP Client

HTTP/SSE clients for connecting to FastMCP arithmetic server.

## Setup

```bash
npm install
```

## Usage

### 1. Start your server (in MCP_TRY folder)
```bash
python mcp_arithmetic_server.py
```
Server should be running at http://127.0.0.1:8000

### 2. Run a client

**Simple Test:**
```bash
npm run simple
```

**Interactive Mode (Recommended):**
```bash
npm run interactive
```

**Multiple Clients:**
```bash
npm run multi
```

## Interactive Commands

```
> list
> call arithmetic_addition {"a": 5, "b": 3}
> call arithmetic_multiplication {"a": 4, "b": 7}
> quit
```

## Files

- `simple-client.js` - Basic test with predefined calls
- `interactive-client.js` - CLI for manual testing
- `test-multiple-clients.js` - 3 concurrent clients

## Notes

All clients connect via SSE transport to the FastMCP server's `/sse` endpoint.
