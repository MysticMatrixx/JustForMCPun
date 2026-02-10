# 📚 Documentation Index

## Start Here

### 🚀 Just Want to Run It?
**→ GETTING_STARTED.md** - Complete setup and overview

### ⚡ Super Quick?
**→ QUICKSTART.md** - Running in 5 minutes

## Learn the Concepts

### 🎓 New to MCP or TypeScript?
**→ CONCEPTS.md** - Beginner-friendly explanations:
- What is MCP?
- TypeScript basics
- React patterns
- WebSocket communication
- Callbacks and events

### 🏗️ Want to Understand the Architecture?
**→ ARCHITECTURE.md** - Visual diagrams:
- System overview
- Message flows
- File responsibilities
- Security layers

## Reference

### 📖 Complete Documentation
**→ README.md** - Full reference:
- Installation
- Usage
- Architecture
- Extension points
- Learning path

### 📋 Quick Summary
**→ SUMMARY.md** - Project overview:
- What you have
- How it works
- Key features
- Next steps

## Help

### 🔧 Something Not Working?
**→ TROUBLESHOOTING.md** - Common issues:
- Backend offline
- Port conflicts
- Connection failures
- Tool errors
- TypeScript errors

## File Reference

### Core Files
| File | Purpose |
|------|---------|
| `backend/server.js` | WebSocket server, MCP client bridge |
| `src/App.tsx` | React UI, state management |
| `src/websocketClient.ts` | WebSocket communication layer |
| `src/App.css` | UI styling |

### Configuration
| File | Purpose |
|------|---------|
| `package.json` | Dependencies, scripts |
| `vite.config.ts` | Frontend build config |
| `tsconfig.json` | TypeScript compiler settings |
| `index.html` | HTML entry point |

### Quick Start Scripts
| File | Purpose |
|------|---------|
| `INSTALL_AND_START.bat` | One-click setup (Windows) |
| `START.bat` | Quick start (assumes installed) |

## Reading Order Suggestions

### If You're New to Everything
1. GETTING_STARTED.md (overview)
2. CONCEPTS.md (learn fundamentals)
3. QUICKSTART.md (get it running)
4. ARCHITECTURE.md (understand flow)
5. README.md (reference)

### If You Know React/TypeScript
1. QUICKSTART.md (get running)
2. ARCHITECTURE.md (see the flow)
3. README.md (reference)
4. Code exploration

### If You Just Want It Working
1. QUICKSTART.md
2. TROUBLESHOOTING.md (if issues)

### If You Want to Extend It
1. ARCHITECTURE.md (understand structure)
2. README.md (see extension points)
3. CONCEPTS.md (advanced patterns)
4. Code modifications

## Quick Command Reference

```bash
# Install
npm install

# Run everything
npm run dev

# Run separately
npm run dev:backend  # Terminal 1
npm run dev:frontend # Terminal 2

# One-click (Windows)
INSTALL_AND_START.bat
```

## Quick Tips

- **Default ports:** Backend 3001, Frontend 3000
- **Default MCP:** `npx -y @modelcontextprotocol/server-everything`
- **Browser DevTools:** F12 to see console/network
- **Backend logs:** Check terminal for detailed errors

## Learning Path

```
Start → Understand → Customize → Build
  ↓         ↓            ↓          ↓
QUICK    CONCEPTS     README    Custom
START                           MCP Server
```

## Where to Get Help

1. Check relevant documentation above
2. Read error messages in:
   - Activity Log (UI)
   - Browser Console (F12)
   - Backend Terminal
3. Add debug logging to code
4. Review TROUBLESHOOTING.md

## Key Concepts by Doc

| Concept | Best Doc |
|---------|----------|
| What is MCP? | CONCEPTS.md |
| Architecture | ARCHITECTURE.md |
| Installation | QUICKSTART.md |
| Usage | README.md |
| Debugging | TROUBLESHOOTING.md |
| TypeScript | CONCEPTS.md |
| React patterns | CONCEPTS.md |
| Security | README.md, CONCEPTS.md |
| Extension | README.md |

---

**Ready to start?** → GETTING_STARTED.md
