# MCP Web Client - Browser-Based MCP Interface

A visual web interface to connect to and interact with MCP servers. This solves the problem of **"how do I see my MCP client working?"** by providing real-time visual feedback.

## 🎯 What Problem Does This Solve?

**The Challenge:** 
- MCP servers are easy to test (use MCP Inspector)
- But MCP *clients* in browsers can't spawn processes directly
- Hard to visualize what's happening with connections and tools

**The Solution:**
```
Browser (React)  ←WebSocket→  Backend (Node.js)  ←MCP→  MCP Server
    (UI)                      (Bridge)                  (Tools)
```

## 📁 Project Structure

```
WEB_INTERFACE/
├── backend/
│   └── server.js          # WebSocket bridge to MCP servers
├── src/
│   ├── App.tsx            # React UI
│   ├── App.css            # Styling
│   ├── main.tsx           # React entry point
│   └── websocketClient.ts # WebSocket communication layer
├── index.html
├── package.json
├── vite.config.ts
└── tsconfig.json
```

## 🚀 Getting Started

### Step 1: Install Dependencies

```bash
cd D:\TRYS\WEB_INTERFACE
npm install
```

### Step 2: Start Both Servers

```bash
npm run dev
```

This starts:
- **Backend** on `http://localhost:3001` (WebSocket server)
- **Frontend** on `http://localhost:3000` (React app)

Or start them separately:

```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend  
npm run dev:frontend
```

### Step 3: Open Browser

Navigate to `http://localhost:3000`

### Step 4: Connect to an MCP Server

Default settings connect to the MCP "everything" server:
- **Command:** `npx`
- **Arguments:** `-y @modelcontextprotocol/server-everything`

Click **"Connect to MCP Server"**

### Step 5: Interact with Tools

1. Tools appear after connection
2. Click a tool to select it
3. Modify the JSON arguments
4. Click **"Execute Tool"**
5. See results in real-time!

## 🔍 Understanding the Architecture

### Why Do We Need a Backend?

**Problem:** Browsers have security restrictions
- Cannot spawn child processes
- Cannot access file system directly
- Cannot run native commands

**Solution:** Node.js backend acts as a bridge
- Runs MCP servers as child processes
- Forwards browser requests to MCP servers
- Sends responses back to browser via WebSocket

### Data Flow Example

```
User clicks "Connect"
    ↓
Browser sends: { type: 'CONNECT_MCP', command: 'npx', args: [...] }
    ↓
WebSocket → Backend Server
    ↓
Backend spawns MCP server process
    ↓
Backend creates MCP Client
    ↓
Backend sends: { type: 'CONNECT_SUCCESS' }
    ↓
Browser updates UI: "● MCP Connected"
```

## 📝 Key Concepts for Learning

### 1. **TypeScript = JavaScript + Types**

```typescript
// JavaScript (untyped)
function greet(name) {
  return "Hello " + name;
}

// TypeScript (typed)
function greet(name: string): string {
  return "Hello " + name;
}
```

Types catch errors before runtime:
```typescript
// This will error at compile-time, not runtime!
greet(123); // Error: number is not assignable to string
```

### 2. **React State Management**

```typescript
// State = data that triggers re-renders when it changes
const [count, setCount] = useState(0);

// This updates state AND re-renders the component
setCount(count + 1);
```

### 3. **Callbacks (Event Handlers)**

```typescript
// A callback is a function passed as a parameter
function onStatusChange(callback: StatusCallback) {
  this.callbacks.push(callback);
}

// Later, notify all registered callbacks
this.callbacks.forEach(cb => cb(newStatus));
```

### 4. **WebSocket Communication**

```typescript
// Client sends message
websocket.send(JSON.stringify({
  type: 'CONNECT_MCP',
  data: {...}
}));

// Server receives message
websocket.on('message', (msg) => {
  const data = JSON.parse(msg);
  handleMessage(data);
});
```

### 5. **MCP Protocol Flow**

```
1. Create Transport (how to communicate)
2. Create Client (MCP protocol handler)
3. Connect (establish connection)
4. List Tools (what can the server do?)
5. Call Tool (execute a function)
6. Get Result (receive response)
```

## 🔧 Troubleshooting

### Backend Won't Start

**Error:** `Cannot find module '@modelcontextprotocol/sdk'`

**Fix:**
```bash
npm install
```

### Frontend Shows "Backend Offline"

**Check:** Is backend running?
```bash
# Should see: ✓ MCP Bridge Server running on http://localhost:3001
npm run dev:backend
```

### Connection Fails

**Common Issues:**
1. Wrong MCP server command
2. Server not installed
3. Port already in use

**Test MCP server directly:**
```bash
npx -y @modelcontextprotocol/server-everything
```

Should output server info without errors.

## 🎓 Learning Path for AI Agents

Now that you have a working MCP client, here's what to learn next:

### Level 1: Basics (You Are Here ✓)
- ✅ Understand MCP client-server model
- ✅ See tools execution visually
- ✅ Learn TypeScript basics

### Level 2: Custom MCP Servers
- Create your own MCP server
- Define custom tools
- Handle tool parameters

### Level 3: Agent Workflows
- Chain multiple tool calls
- Use tool results in subsequent calls
- Implement decision-making logic

### Level 4: Advanced Patterns
- Streaming responses
- Parallel tool execution
- Error recovery strategies

## 📚 Key Files Explained

### `backend/server.js`
- Creates WebSocket server
- Manages MCP client connections
- Forwards messages between browser and MCP

### `src/websocketClient.ts`
- Handles WebSocket communication
- Manages callbacks for status/logs/tools
- Type-safe message handling

### `src/App.tsx`
- React UI component
- State management
- Event handlers for user actions

## 🔐 Security Considerations

**Current Implementation:** Development only!

**Production Requirements:**
1. **Authentication:** Add user login
2. **Validation:** Sanitize all inputs
3. **Rate Limiting:** Prevent abuse
4. **HTTPS:** Encrypt WebSocket traffic
5. **Sandboxing:** Isolate MCP server processes

**Example Attack Vector:**
```typescript
// UNSAFE: User could inject malicious command
serverCommand: "npx && rm -rf /"

// SAFE: Whitelist allowed commands
const ALLOWED_COMMANDS = ['npx', 'node'];
if (!ALLOWED_COMMANDS.includes(serverCommand)) {
  throw new Error('Invalid command');
}
```

## 💡 Extending This Project

### Add New Features

1. **Multiple Connections**
   - Track multiple MCP servers
   - Switch between them in UI

2. **Tool History**
   - Save executed tools
   - Replay previous calls

3. **Auto-Complete**
   - Suggest tool parameters
   - Validate JSON schema

4. **Export Results**
   - Download tool outputs
   - Save conversation history

## 🤝 Common Patterns

### Pattern 1: Request-Response
```typescript
// Browser → Backend
{ type: 'LIST_TOOLS' }

// Backend → Browser
{ type: 'TOOLS_LIST', tools: [...] }
```

### Pattern 2: Event Broadcasting
```typescript
// Backend sends logs to all connected clients
wss.clients.forEach(client => {
  client.send(JSON.stringify({ type: 'LOG', ... }));
});
```

### Pattern 3: State Synchronization
```typescript
// Keep browser state in sync with backend
useEffect(() => {
  wsClient.onStatusChange(status => setMcpStatus(status));
}, []);
```

## 📖 Next Steps

1. **Run the app** - See it working
2. **Modify a tool call** - Change parameters
3. **Read the logs** - Understand the flow
4. **Add console.logs** - Debug deeper
5. **Create a custom MCP server** - Build your own tools

## 🆘 Getting Help

If stuck:
1. Check Activity Log in UI
2. Check browser console (F12)
3. Check backend terminal output
4. Add more logging to understand flow

## 📜 License

MIT - Feel free to use and modify!
