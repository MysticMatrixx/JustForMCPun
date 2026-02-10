// ============================================
// MCP BRIDGE SERVER
// This Node.js server acts as a bridge between
// the browser and MCP servers
// ============================================

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import express from 'express';
import { WebSocketServer } from 'ws';

const app = express();
const PORT = 3001;

// Start Express server
const server = app.listen(PORT, () => {
  console.log(`✓ MCP Bridge Server running on http://localhost:${PORT}`);
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

// Store active MCP connections
const activeConnections = new Map();

// ============================================
// WEBSOCKET CONNECTION HANDLER
// ============================================

wss.on('connection', (websocket) => {
  console.log('✓ Browser client connected');
  
  websocket.on('message', async (rawMessage) => {
    try {
      const message = JSON.parse(rawMessage.toString());
      console.log('Received:', message.type);
      
      switch (message.type) {
        case 'CONNECT_MCP':
          await handleMcpConnect(websocket, message);
          break;
        case 'DISCONNECT_MCP':
          await handleMcpDisconnect(websocket, message);
          break;
        case 'LIST_TOOLS':
          await handleListTools(websocket, message);
          break;
        case 'CALL_TOOL':
          await handleCallTool(websocket, message);
          break;
        default:
          sendError(websocket, `Unknown message type: ${message.type}`);
      }
    } catch (error) {
      sendError(websocket, `Message parsing error: ${error.message}`);
    }
  });
  
  websocket.on('close', () => {
    console.log('✗ Browser client disconnected');
  });
});

// ============================================
// MESSAGE HANDLERS
// ============================================

async function handleMcpConnect(websocket, message) {
  const { connectionId, command, args } = message;
  
  try {
    sendLog(websocket, `Connecting to: ${command} ${args.join(' ')}`, 'info');
    
    const transport = new StdioClientTransport({
      command: command,
      args: args
    });
    
    const mcpClient = new Client(
      { name: 'mcp-web-client', version: '1.0.0' },
      { capabilities: {} }
    );
    
    await mcpClient.connect(transport);
    
    activeConnections.set(connectionId, { mcpClient, transport });
    
    sendLog(websocket, '✓ Successfully connected to MCP server', 'success');
    
    websocket.send(JSON.stringify({
      type: 'CONNECT_SUCCESS',
      connectionId
    }));
    
  } catch (error) {
    sendLog(websocket, `✗ Connection failed: ${error.message}`, 'error');
    
    websocket.send(JSON.stringify({
      type: 'CONNECT_ERROR',
      connectionId,
      error: error.message
    }));
  }
}

async function handleMcpDisconnect(websocket, message) {
  const { connectionId } = message;
  
  try {
    const connection = activeConnections.get(connectionId);
    
    if (connection) {
      await connection.mcpClient.close();
      activeConnections.delete(connectionId);
      sendLog(websocket, 'Disconnected from MCP server', 'info');
    }
    
    websocket.send(JSON.stringify({
      type: 'DISCONNECT_SUCCESS',
      connectionId
    }));
    
  } catch (error) {
    sendError(websocket, `Disconnect error: ${error.message}`);
  }
}

async function handleListTools(websocket, message) {
  const { connectionId } = message;
  
  try {
    const connection = activeConnections.get(connectionId);
    
    if (!connection) {
      throw new Error('Not connected');
    }
    
    sendLog(websocket, 'Fetching available tools...', 'info');
    
    const response = await connection.mcpClient.listTools();
    
    const tools = response.tools.map(tool => ({
      name: tool.name,
      description: tool.description || 'No description',
      inputSchema: tool.inputSchema
    }));
    
    sendLog(websocket, `✓ Found ${tools.length} tools`, 'success');
    
    websocket.send(JSON.stringify({
      type: 'TOOLS_LIST',
      connectionId,
      tools
    }));
    
  } catch (error) {
    sendLog(websocket, `✗ Failed to fetch tools: ${error.message}`, 'error');
    sendError(websocket, error.message);
  }
}

async function handleCallTool(websocket, message) {
  const { connectionId, toolName, toolArguments } = message;
  
  try {
    const connection = activeConnections.get(connectionId);
    
    if (!connection) {
      throw new Error('Not connected');
    }
    
    sendLog(websocket, `Calling tool: ${toolName}`, 'info');
    
    const result = await connection.mcpClient.callTool({
      name: toolName,
      arguments: toolArguments
    });
    
    sendLog(websocket, `✓ Tool executed successfully`, 'success');
    
    websocket.send(JSON.stringify({
      type: 'TOOL_RESULT',
      connectionId,
      toolName,
      result
    }));
    
  } catch (error) {
    sendLog(websocket, `✗ Tool execution failed: ${error.message}`, 'error');
    
    websocket.send(JSON.stringify({
      type: 'TOOL_ERROR',
      connectionId,
      toolName,
      error: error.message
    }));
  }
}

// ============================================
// HELPER FUNCTIONS
// ============================================

function sendLog(websocket, message, type) {
  websocket.send(JSON.stringify({
    type: 'LOG',
    logEntry: {
      timestamp: new Date().toISOString(),
      message,
      logType: type
    }
  }));
}

function sendError(websocket, errorMessage) {
  websocket.send(JSON.stringify({
    type: 'ERROR',
    error: errorMessage
  }));
}
