// ============================================
// WEBSOCKET CLIENT FOR MCP BRIDGE
// Handles all communication with backend server
// ============================================

// Message types that can be sent/received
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

// Callback function types
type StatusCallback = (status: ConnectionStatus) => void;
type LogCallback = (log: LogEntry) => void;
type ToolsCallback = (tools: ToolInfo[]) => void;
type ToolResultCallback = (toolName: string, result: any) => void;

export class WebSocketMCPClient {
  private websocket: WebSocket | null = null;
  private connectionId: string = 'main';
  private currentStatus: ConnectionStatus = 'disconnected';
  
  // Callbacks
  private statusCallbacks: StatusCallback[] = [];
  private logCallbacks: LogCallback[] = [];
  private toolsCallbacks: ToolsCallback[] = [];
  private toolResultCallbacks: ToolResultCallback[] = [];

  // ============================================
  // CONNECT TO BACKEND SERVER
  // ============================================
  
  connectToBackend() {
    return new Promise((resolve, reject) => {
      try {
        // Connect to WebSocket server
        this.websocket = new WebSocket('ws://localhost:3001');
        
        this.websocket.onopen = () => {
          this.addLog('Connected to bridge server', 'success');
          resolve(true);
        };
        
        this.websocket.onmessage = (event) => {
          this.handleMessage(JSON.parse(event.data));
        };
        
        this.websocket.onerror = (error) => {
          this.addLog('WebSocket error - Is backend running?', 'error');
          reject(error);
        };
        
        this.websocket.onclose = () => {
          this.addLog('Disconnected from bridge server', 'info');
          this.updateStatus('disconnected');
        };
        
      } catch (error: any) {
        reject(error);
      }
    });
  }

  // ============================================
  // HANDLE INCOMING MESSAGES
  // ============================================
  
  private handleMessage(message: any) {
    switch (message.type) {
      case 'CONNECT_SUCCESS':
        this.updateStatus('connected');
        // Automatically fetch tools after connection
        this.fetchTools();
        break;
        
      case 'CONNECT_ERROR':
        this.updateStatus('error');
        break;
        
      case 'TOOLS_LIST':
        this.toolsCallbacks.forEach(cb => cb(message.tools));
        break;
        
      case 'TOOL_RESULT':
        this.toolResultCallbacks.forEach(cb => 
          cb(message.toolName, message.result)
        );
        break;
        
      case 'TOOL_ERROR':
        this.addLog(`Tool error: ${message.error}`, 'error');
        break;
        
      case 'LOG':
        this.addLog(message.logEntry.message, message.logEntry.logType);
        break;
        
      case 'ERROR':
        this.addLog(message.error, 'error');
        break;
    }
  }

  // ============================================
  // SEND MESSAGES TO BACKEND
  // ============================================
  
  async connectToMCPServer(command: string, args: string[]) {
    if (!this.websocket) {
      throw new Error('Not connected to backend');
    }
    
    this.updateStatus('connecting');
    
    this.websocket.send(JSON.stringify({
      type: 'CONNECT_MCP',
      connectionId: this.connectionId,
      command,
      args
    }));
  }

  async disconnectFromMCPServer() {
    if (!this.websocket) return;
    
    this.websocket.send(JSON.stringify({
      type: 'DISCONNECT_MCP',
      connectionId: this.connectionId
    }));
    
    this.updateStatus('disconnected');
  }

  async fetchTools() {
    if (!this.websocket) return;
    
    this.websocket.send(JSON.stringify({
      type: 'LIST_TOOLS',
      connectionId: this.connectionId
    }));
  }

  async callTool(toolName: string, toolArguments: any) {
    if (!this.websocket) {
      throw new Error('Not connected');
    }
    
    this.websocket.send(JSON.stringify({
      type: 'CALL_TOOL',
      connectionId: this.connectionId,
      toolName,
      toolArguments
    }));
  }

  // ============================================
  // CALLBACK REGISTRATION
  // ============================================
  
  onStatusChange(callback: StatusCallback) {
    this.statusCallbacks.push(callback);
  }

  onLog(callback: LogCallback) {
    this.logCallbacks.push(callback);
  }

  onToolsUpdate(callback: ToolsCallback) {
    this.toolsCallbacks.push(callback);
  }

  onToolResult(callback: ToolResultCallback) {
    this.toolResultCallbacks.push(callback);
  }

  getStatus() {
    return this.currentStatus;
  }

  // ============================================
  // INTERNAL HELPERS
  // ============================================
  
  private addLog(message: string, logType: 'info' | 'error' | 'success') {
    const logEntry: LogEntry = {
      timestamp: new Date().toISOString(),
      message,
      logType
    };
    this.logCallbacks.forEach(cb => cb(logEntry));
  }

  private updateStatus(status: ConnectionStatus) {
    this.currentStatus = status;
    this.statusCallbacks.forEach(cb => cb(status));
  }
}
