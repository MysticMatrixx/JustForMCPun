# Installation & Testing Guide

## ✓ Files Created
- `mcp_arithmetic_server.py` - Main MCP server
- `requirements.txt` - Dependencies
- `test_functions.py` - Function tests (completed ✓)
- `README.md` - Documentation

## ✓ Tests Completed

**Function Logic Test** - PASSED ✓
- Addition: 5 + 7 = 12
- Multiplication: 12 × 8 = 96
- Float operations working correctly
- Python syntax validated

## Installation Steps

### 1. Install Dependencies

Choose one method:

**Option A - Using pip:**
```bash
pip install mcp fastmcp uvicorn
```

**Option B - Using requirements file:**
```bash
pip install -r requirements.txt
```

**Option C - If pip not available:**
First install pip, then run Option A or B.

### 2. Run the Server

```bash
python mcp_arithmetic_server.py
```

Server will start at: `http://localhost:8000`

### 3. Test the Server

**Using MCP Inspector:**
```bash
npx @modelcontextprotocol/inspector
```
Then connect to: `http://localhost:8000/sse`

**Using curl:**
```bash
curl http://localhost:8000/health
```

## Current Status

✓ Files written to: `D:\TRYS\MCP_TRY\`
✓ Arithmetic functions tested and working
✓ Server syntax validated
⚠ Awaiting dependency installation (pip not found in current Python)

## Next Steps

1. Install the MCP dependencies
2. Run the server
3. Connect with an MCP client

## Configuration for Claude Desktop

After server is running, add to Claude Desktop config:

```json
{
  "mcpServers": {
    "arithmetic": {
      "url": "http://localhost:8000/sse"
    }
  }
}
```

Config location:
- **Windows:** `%APPDATA%/Claude/claude_desktop_config.json`
- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
