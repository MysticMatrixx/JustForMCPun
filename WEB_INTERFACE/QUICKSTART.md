# 🚀 Quick Start Guide - Get Running in 5 Minutes

## Step 1: Install Dependencies (2 min)

Open terminal in `D:\TRYS\WEB_INTERFACE`:

```bash
npm install
```

Wait for packages to download (~100MB).

## Step 2: Start the Application (1 min)

### Option A: One Command (Recommended)
```bash
npm run dev
```

This starts both backend and frontend automatically.

### Option B: Separate Terminals
```bash
# Terminal 1 - Backend
npm run dev:backend

# Terminal 2 - Frontend
npm run dev:frontend
```

## Step 3: Open Browser (30 sec)

Navigate to: **http://localhost:3000**

You should see the MCP Web Client interface.

## Step 4: Connect to MCP Server (1 min)

1. Leave default settings:
   - **Command:** `npx`
   - **Arguments:** `-y @modelcontextprotocol/server-everything`

2. Click **"Connect to MCP Server"**

3. Watch the Activity Log - should see:
   ```
   Connected to bridge server
   Connecting to: npx -y @modelcontextprotocol/server-everything
   ✓ Successfully connected to MCP server
   Fetching available tools...
   ✓ Found X tools
   ```

## Step 5: Use a Tool (30 sec)

1. Click any tool in the "Available Tools" section
2. Modify the JSON arguments if needed
3. Click **"▶ Execute Tool"**
4. See the result below!

---

## ✅ Success Checklist

- [ ] Backend shows: `✓ MCP Bridge Server running on http://localhost:3001`
- [ ] Frontend opens in browser at `http://localhost:3000`
- [ ] Status indicator shows: `● MCP Connected` (green)
- [ ] Tools appear after connection
- [ ] Tool execution returns results

---

## ❌ Troubleshooting

### "Backend Server Not Running"
```bash
# Start backend separately
npm run dev:backend
```

### "Port already in use"
```bash
# Kill process on port 3001
netstat -ano | findstr :3001
taskkill /PID [NUMBER] /F
```

### "npm install fails"
```bash
# Clear cache and retry
npm cache clean --force
npm install
```

---

## 🎯 What You Just Built

```
Browser ←WebSocket→ Backend ←MCP→ MCP Server
   ↓                  ↓              ↓
  React           Node.js         Tools
   UI            Bridge         (read, write, etc.)
```

**Visual feedback for MCP client connections!**

---

## 📚 Next Steps

1. **Read CONCEPTS.md** - Understand how it works
2. **Read ARCHITECTURE.md** - See the complete flow
3. **Modify the UI** - Change colors, add features
4. **Create custom MCP server** - Build your own tools

---

## 🆘 Need Help?

- **Logs not showing?** Check browser console (F12)
- **Connection fails?** Check backend terminal for errors
- **Tool errors?** Verify JSON arguments are valid

See **TROUBLESHOOTING.md** for detailed help.
