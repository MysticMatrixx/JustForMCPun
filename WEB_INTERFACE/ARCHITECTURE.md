# 🎨 MCP Web Client - Visual Architecture

## Complete System Overview

```
┌─────────────────────────────────────────────────────────────────────┐
│                         YOUR COMPUTER                                │
├─────────────────────────────────────────────────────────────────────┤
│                                                                       │
│  ┌──────────────────┐         ┌──────────────────┐                  │
│  │   BROWSER        │         │   BACKEND        │                  │
│  │ localhost:3000   │◄───────►│ localhost:3001   │                  │
│  │                  │         │                  │                  │
│  │  ┌────────────┐  │ WebSocket  ┌───────────┐  │                  │
│  │  │   React    │  │         │  │ Express   │  │                  │
│  │  │    App     │  │         │  │ WebSocket │  │                  │
│  │  └────────────┘  │         │  │  Server   │  │                  │
│  │        ↕          │         │  └───────────┘  │                  │
│  │  ┌────────────┐  │         │        ↕         │                  │
│  │  │ WebSocket  │  │         │  ┌───────────┐  │                  │
│  │  │   Client   │  │         │  │ MCP Client│  │                  │
│  └──┴────────────┴──┘         │  └───────────┘  │                  │
│                                │        ↕         │                  │
│                                │  ┌───────────┐  │                  │
│                                │  │ Transport │  │                  │
│                                │  └───────────┘  │                  │
│                                └────────┬─────────┘                  │
│                                         │                            │
│                                         │ stdio                      │
│                                         ↕                            │
│                                ┌─────────────────┐                   │
│                                │   MCP SERVER    │                   │
│                                │                 │                   │
│                                │  Tools:         │                   │
│                                │  • read_file    │                   │
│                                │  • write_file   │                   │
│                                │  • list_dir     │                   │
│                                └─────────────────┘                   │
│                                                                       │
└───────────────────────────────────────────────────────────────────────┘
```

## Message Flow: Connecting to MCP Server

```
USER ACTION: Click "Connect to MCP Server"
    │
    ├─► [Browser: App.tsx]
    │   handleConnectMCP() called
    │   ↓
    ├─► [Browser: websocketClient.ts]
    │   connectToMCPServer() called
    │   Sends: { type: 'CONNECT_MCP', command: 'npx', args: [...] }
    │   ↓
    ├─► [WebSocket] ─────────────────────────►
    │                                          ↓
    │                              [Backend: server.js]
    │                              handleMcpConnect() called
    │                              ↓
    │                              Creates StdioClientTransport
    │                              ↓
    │                              Spawns: npx -y @modelcontextprotocol/...
    │                              ↓
    │                              Creates MCP Client
    │                              ↓
    │                              await mcpClient.connect(transport)
    │                              ↓
    │                              [MCP Server starts]
    │                              ↓
    │                              Sends: { type: 'CONNECT_SUCCESS' }
    │   ◄───────────────────────── WebSocket
    │   ↓
    ├─► [Browser: websocketClient.ts]
    │   handleMessage() receives CONNECT_SUCCESS
    │   Calls statusCallbacks with 'connected'
    │   ↓
    ├─► [Browser: App.tsx]
    │   setMcpStatus('connected')
    │   ↓
    └─► [UI Updates] Status indicator turns GREEN
        "● MCP Connected"
```

## Message Flow: Calling a Tool

```
USER ACTION: Click "Execute Tool"
    │
    ├─► [Browser: App.tsx]
    │   handleCallTool() called
    │   Parses toolArgs JSON
    │   ↓
    ├─► [Browser: websocketClient.ts]
    │   callTool(toolName, toolArguments)
    │   Sends: { type: 'CALL_TOOL', toolName, toolArguments }
    │   ↓
    ├─► [WebSocket] ─────────────────────────►
    │                                          ↓
    │                              [Backend: server.js]
    │                              handleCallTool() called
    │                              ↓
    │                              mcpClient.callTool({
    │                                name: toolName,
    │                                arguments: toolArguments
    │                              })
    │                              ↓
    │                              [MCP Server]
    │                              Executes tool (e.g., reads file)
    │                              Returns: { content: [...], isError: false }
    │                              ↓
    │                              [Backend: server.js]
    │                              Sends: { type: 'TOOL_RESULT', result }
    │   ◄───────────────────────── WebSocket
    │   ↓
    ├─► [Browser: websocketClient.ts]
    │   handleMessage() receives TOOL_RESULT
    │   Calls toolResultCallbacks
    │   ↓
    ├─► [Browser: App.tsx]
    │   setToolResult(result)
    │   ↓
    └─► [UI Updates] Result box appears with JSON output
```

## File Responsibilities

```
┌─────────────────────────────────────────────────────────┐
│ App.tsx                                                  │
├──────────────────────────────────────────────────────────┤
│ • React UI components                                    │
│ • State management (useState)                            │
│ • Event handlers (onClick)                               │
│ • Renders:                                               │
│   - Connection panel                                     │
│   - Tools list                                           │
│   - Tool executor                                        │
│   - Activity log                                         │
└──────────────────────────────────────────────────────────┘
                         │
                         │ uses
                         ↓
┌─────────────────────────────────────────────────────────┐
│ websocketClient.ts                                       │
├──────────────────────────────────────────────────────────┤
│ • WebSocket connection management                        │
│ • Message sending/receiving                              │
│ • Callback registration                                  │
│ • Type definitions                                       │
│ • Methods:                                               │
│   - connectToBackend()                                   │
│   - connectToMCPServer()                                 │
│   - callTool()                                           │
│   - onStatusChange()                                     │
└──────────────────────────────────────────────────────────┘
                         │
                         │ WebSocket
                         ↓
┌─────────────────────────────────────────────────────────┐
│ backend/server.js                                        │
├──────────────────────────────────────────────────────────┤
│ • WebSocket server                                       │
│ • MCP client lifecycle                                   │
│ • Message routing                                        │
│ • Handlers:                                              │
│   - handleMcpConnect()                                   │
│   - handleMcpDisconnect()                                │
│   - handleListTools()                                    │
│   - handleCallTool()                                     │
│ • Uses:                                                  │
│   - @modelcontextprotocol/sdk                            │
│   - ws (WebSocket library)                               │
│   - express (HTTP server)                                │
└──────────────────────────────────────────────────────────┘
                         │
                         │ MCP Protocol
                         ↓
┌─────────────────────────────────────────────────────────┐
│ MCP Server (External Process)                            │
├──────────────────────────────────────────────────────────┤
│ • Provides tools via MCP protocol                        │
│ • Examples:                                              │
│   - @modelcontextprotocol/server-everything              │
│   - Custom MCP servers                                   │
└──────────────────────────────────────────────────────────┘
```

## State Flow in React

```
┌─────────────────────────────────────────┐
│ Component Renders                        │
│ Initial state: mcpStatus = 'disconnected'│
└────────────┬─────────────────────────────┘
             │
             │ User clicks "Connect"
             ↓
┌─────────────────────────────────────────┐
│ Event Handler Runs                      │
│ handleConnectMCP()                       │
└────────────┬─────────────────────────────┘
             │
             │ Calls async function
             ↓
┌─────────────────────────────────────────┐
│ WebSocket Message Sent                  │
│ wsClient.connectToMCPServer(...)         │
└────────────┬─────────────────────────────┘
             │
             │ Backend responds
             ↓
┌─────────────────────────────────────────┐
│ Callback Triggered                      │
│ onStatusChange('connected')              │
└────────────┬─────────────────────────────┘
             │
             │ Updates state
             ↓
┌─────────────────────────────────────────┐
│ setState Called                          │
│ setMcpStatus('connected')                │
└────────────┬─────────────────────────────┘
             │
             │ React detects change
             ↓
┌─────────────────────────────────────────┐
│ Component Re-renders                     │
│ New state: mcpStatus = 'connected'       │
│ UI shows green indicator                 │
└───────────────────────────────────────────┘
```

## Security Layers

```
┌──────────────────────────────────────────────────────┐
│ LAYER 1: Browser                                      │
│ • Input validation (JSON parsing)                     │
│ • UI validation (check fields not empty)              │
│ • No direct system access                             │
└───────────────────┬───────────────────────────────────┘
                    │
                    │ WebSocket (wss:// in production)
                    ↓
┌──────────────────────────────────────────────────────┐
│ LAYER 2: Backend                                      │
│ • Command whitelist (SHOULD ADD!)                     │
│ • Argument sanitization (SHOULD ADD!)                 │
│ • Rate limiting (SHOULD ADD!)                         │
│ • Authentication (SHOULD ADD!)                        │
└───────────────────┬───────────────────────────────────┘
                    │
                    │ MCP Protocol
                    ↓
┌──────────────────────────────────────────────────────┐
│ LAYER 3: MCP Server                                   │
│ • Runs in isolated process                            │
│ • Has its own permissions                             │
│ • Can be sandboxed further (containers)               │
└────────────────────────────────────────────────────────┘
```

## Development vs Production

```
┌─────────────────────────────────────────────────────────┐
│ DEVELOPMENT (Current Setup)                             │
├──────────────────────────────────────────────────────────┤
│ Frontend:  localhost:3000 (Vite dev server)             │
│ Backend:   localhost:3001 (Node.js)                     │
│ WebSocket: ws://localhost:3001 (unencrypted)            │
│ MCP:       Spawned directly on same machine             │
└──────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────┐
│ PRODUCTION (What You'd Need)                            │
├──────────────────────────────────────────────────────────┤
│ Frontend:  https://yourapp.com (Static CDN)             │
│ Backend:   https://api.yourapp.com (Server)             │
│ WebSocket: wss://api.yourapp.com (encrypted)            │
│ MCP:       Containerized processes with limits          │
│ Auth:      JWT tokens, OAuth                            │
│ Firewall:  Only allow specific ports                    │
└──────────────────────────────────────────────────────────┘
```

## Quick Reference: Common Operations

### Check if Backend is Running
```bash
# Should see: ✓ MCP Bridge Server running
curl http://localhost:3001
```

### Check WebSocket Connection
```javascript
// In browser console (F12)
new WebSocket('ws://localhost:3001')
// Should not error
```

### Test MCP Server Directly
```bash
npx -y @modelcontextprotocol/server-everything
# Should start without errors
```

### See Network Traffic
1. Open DevTools (F12)
2. Go to Network tab
3. Filter: WS (WebSocket)
4. Click connection
5. See Messages tab

### Add Debug Logging
```typescript
// In any file
console.log('DEBUG:', variableName);
console.log('STATE:', { mcpStatus, availableTools });
```
