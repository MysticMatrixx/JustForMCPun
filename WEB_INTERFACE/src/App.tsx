import { useState, useEffect } from 'react';
import { WebSocketMCPClient } from './websocketClient';
import './App.css';

type ConnectionStatus = 'disconnected' | 'connecting' | 'connected' | 'error';

type LogEntry = {
  timestamp: string;
  message: string;
  logType: 'info' | 'error' | 'success';
};

type ToolInfo = {
  name: string;
  description: string;
  inputSchema: any;
};

function App() {
  // WebSocket client - created once
  const [wsClient] = useState(() => new WebSocketMCPClient());
  
  // Connection states
  const [backendConnected, setBackendConnected] = useState(false);
  const [mcpStatus, setMcpStatus] = useState<ConnectionStatus>('disconnected');
  
  // UI state
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [availableTools, setAvailableTools] = useState<ToolInfo[]>([]);
  
  // Form inputs
  const [serverCommand, setServerCommand] = useState('npx');
  const [serverArgs, setServerArgs] = useState('-y @modelcontextprotocol/server-everything');
  
  // Tool execution
  const [selectedTool, setSelectedTool] = useState('');
  const [toolArgs, setToolArgs] = useState('{}');
  const [toolResult, setToolResult] = useState<any>(null);

  // ============================================
  // SETUP - Connect to backend on mount
  // ============================================
  
  useEffect(() => {
    // Register all callbacks
    wsClient.onStatusChange((status) => setMcpStatus(status));
    wsClient.onLog((log) => setLogs(prev => [...prev, log]));
    wsClient.onToolsUpdate((tools) => setAvailableTools(tools));
    wsClient.onToolResult((toolName, result) => {
      setToolResult(result);
    });
    
    // Connect to backend
    wsClient.connectToBackend()
      .then(() => setBackendConnected(true))
      .catch((err) => {
        console.error('Backend connection failed:', err);
        alert('Failed to connect to backend server. Make sure it\'s running on port 3001');
      });
    
    return () => {
      wsClient.disconnectFromMCPServer();
    };
  }, [wsClient]);

  // ============================================
  // EVENT HANDLERS
  // ============================================

  const handleConnectMCP = async () => {
    const argsArray = serverArgs.split(' ').filter(a => a.length > 0);
    await wsClient.connectToMCPServer(serverCommand, argsArray);
  };

  const handleDisconnectMCP = async () => {
    await wsClient.disconnectFromMCPServer();
    setAvailableTools([]);
    setToolResult(null);
  };

  const handleToolSelect = (toolName: string) => {
    setSelectedTool(toolName);
    const tool = availableTools.find(t => t.name === toolName);
    
    if (tool?.inputSchema?.properties) {
      const exampleArgs: any = {};
      Object.keys(tool.inputSchema.properties).forEach(key => {
        exampleArgs[key] = `<${key}>`;
      });
      setToolArgs(JSON.stringify(exampleArgs, null, 2));
    }
  };

  const handleCallTool = async () => {
    if (!selectedTool) {
      alert('Select a tool first');
      return;
    }
    
    try {
      const parsedArgs = JSON.parse(toolArgs);
      setToolResult(null); // Clear previous result
      await wsClient.callTool(selectedTool, parsedArgs);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  // ============================================
  // STATUS HELPERS
  // ============================================
  
  const getStatusColor = () => {
    if (!backendConnected) return '#94a3b8';
    switch (mcpStatus) {
      case 'connected': return '#22c55e';
      case 'connecting': return '#eab308';
      case 'error': return '#ef4444';
      default: return '#94a3b8';
    }
  };

  const getStatusText = () => {
    if (!backendConnected) return '✗ Backend Offline';
    switch (mcpStatus) {
      case 'connected': return '● MCP Connected';
      case 'connecting': return '◐ Connecting...';
      case 'error': return '✗ Error';
      default: return '○ Not Connected';
    }
  };

  // ============================================
  // RENDER
  // ============================================

  return (
    <div className="app">
      <header className="app-header">
        <h1>🔌 MCP Web Client</h1>
        <div className="status-indicator" style={{ color: getStatusColor() }}>
          {getStatusText()}
        </div>
      </header>

      {!backendConnected && (
        <div className="panel error-panel">
          <h2>⚠️ Backend Server Not Running</h2>
          <p>Start the backend server with: <code>npm run dev:backend</code></p>
        </div>
      )}

      {/* CONNECTION PANEL */}
      <div className="panel">
        <h2>1. Connect to MCP Server</h2>
        
        <div className="form-group">
          <label>Command:</label>
          <input
            type="text"
            value={serverCommand}
            onChange={(e) => setServerCommand(e.target.value)}
            disabled={mcpStatus !== 'disconnected' || !backendConnected}
          />
        </div>
        
        <div className="form-group">
          <label>Arguments:</label>
          <input
            type="text"
            value={serverArgs}
            onChange={(e) => setServerArgs(e.target.value)}
            disabled={mcpStatus !== 'disconnected' || !backendConnected}
          />
        </div>

        <div className="button-group">
          {mcpStatus === 'disconnected' || mcpStatus === 'error' ? (
            <button 
              onClick={handleConnectMCP} 
              className="btn btn-primary"
              disabled={!backendConnected}
            >
              Connect to MCP Server
            </button>
          ) : (
            <button onClick={handleDisconnectMCP} className="btn btn-danger">
              Disconnect
            </button>
          )}
        </div>
      </div>

      {/* TOOLS PANEL */}
      {mcpStatus === 'connected' && (
        <div className="panel">
          <h2>2. Available Tools ({availableTools.length})</h2>
          
          <div className="tools-grid">
            {availableTools.map((tool) => (
              <div
                key={tool.name}
                className={`tool-card ${selectedTool === tool.name ? 'selected' : ''}`}
                onClick={() => handleToolSelect(tool.name)}
              >
                <div className="tool-name">{tool.name}</div>
                <div className="tool-desc">{tool.description}</div>
              </div>
            ))}
          </div>

          {selectedTool && (
            <div className="tool-executor">
              <h3>3. Execute: {selectedTool}</h3>
              
              <div className="form-group">
                <label>Arguments (JSON):</label>
                <textarea
                  value={toolArgs}
                  onChange={(e) => setToolArgs(e.target.value)}
                  rows={6}
                />
              </div>
              
              <button onClick={handleCallTool} className="btn btn-primary">
                ▶ Execute Tool
              </button>

              {toolResult && (
                <div className="result-box">
                  <h4>Result:</h4>
                  <pre>{JSON.stringify(toolResult, null, 2)}</pre>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* ACTIVITY LOG */}
      <div className="panel">
        <h2>Activity Log</h2>
        <div className="logs-container">
          {logs.map((log, i) => (
            <div key={i} className={`log-entry log-${log.logType}`}>
              <span className="log-time">
                {new Date(log.timestamp).toLocaleTimeString()}
              </span>
              <span className="log-msg">{log.message}</span>
            </div>
          ))}
          {logs.length === 0 && (
            <div className="log-empty">Waiting for activity...</div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
