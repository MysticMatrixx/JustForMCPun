# 🔧 Troubleshooting Guide

## Quick Fixes

### "Backend Server Not Running"

**Symptom:** Red warning in UI

**Fix:**
```bash
cd D:\TRYS\WEB_INTERFACE
npm run dev:backend
```

Should see: `✓ MCP Bridge Server running on http://localhost:3001`

---

### "Cannot find module"

**Symptom:** Backend crashes with module not found

**Fix:**
```bash
npm install
```

---

### "Port already in use"

**Symptom:** `EADDRINUSE: address already in use :::3001`

**Fix Option 1:** Kill existing process
```bash
# Windows
netstat -ano | findstr :3001
taskkill /PID [PID_NUMBER] /F

# Linux/Mac
lsof -ti:3001 | xargs kill
```

**Fix Option 2:** Change port in `backend/server.js`
```javascript
const PORT = 3002; // Change from 3001
```

---

### "WebSocket connection failed"

**Check:**
1. Is backend running? (Terminal 1)
2. Check backend logs for errors
3. Try: `ws://localhost:3001` in browser console:
```javascript
new WebSocket('ws://localhost:3001')
```

---

### "MCP Connection Failed"

**Common Causes:**

1. **Server not installed**
```bash
# Test directly:
npx -y @modelcontextprotocol/server-everything
```

2. **Wrong command/args**
- Check spelling
- Try default: `npx` + `-y @modelcontextprotocol/server-everything`

3. **Network proxy issues**
- Disable VPN
- Check firewall

---

### "Tool execution fails"

**Debug Steps:**

1. Check arguments are valid JSON
```json
{
  "path": "/test/file.txt"
}
```

2. Check backend logs - shows actual MCP error

3. Test tool manually:
```bash
# Run MCP server directly
npx -y @modelcontextprotocol/server-everything
# Then use MCP Inspector to test
```

---

### TypeScript Errors

**Symptom:** Red squiggles in VSCode

**Fix:** Most can be ignored for learning, but common ones:

```typescript
// Error: Object is possibly 'null'
if (myVariable !== null) {
  // Now it's safe
  myVariable.doSomething();
}

// Error: Type 'string' not assignable to type 'number'
const num: number = parseInt(stringValue);
```

---

### Hot Reload Not Working

**Fix:**
1. Hard refresh: `Ctrl + Shift + R`
2. Check Vite terminal - should say "Reloading..."
3. Restart: `Ctrl + C` then `npm run dev:frontend`

---

## Getting More Help

### 1. Check Logs

**Browser Console (F12):**
- WebSocket messages
- JavaScript errors
- Network activity

**Backend Terminal:**
- Connection events
- MCP errors
- Server status

### 2. Enable Verbose Logging

Add to `backend/server.js`:
```javascript
websocket.on('message', async (rawMessage) => {
  console.log('RAW MESSAGE:', rawMessage.toString());
  // ... rest of code
});
```

Add to `src/websocketClient.ts`:
```typescript
private handleMessage(message: any) {
  console.log('RECEIVED:', message);
  // ... rest of code
}
```

### 3. Test Components Separately

**Test Backend:**
```bash
node backend/server.js
# Should start without errors
```

**Test Frontend:**
```bash
npm run dev:frontend
# Should open browser
```

### 4. Common Windows Issues

**PowerShell Execution Policy:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

**PATH Issues:**
- Ensure Node.js in PATH
- Restart terminal after installing Node

### 5. Reset Everything

```bash
# Delete and reinstall
rd /s node_modules
del package-lock.json
npm install

# Restart
npm run dev
```

---

## Still Stuck?

1. Check versions:
```bash
node --version  # Should be 18+
npm --version   # Should be 9+
```

2. Try example MCP server:
```bash
npx -y @modelcontextprotocol/server-everything
```

3. Add detailed logging everywhere
4. Test each component in isolation
