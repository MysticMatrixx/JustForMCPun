"""
MCP Arithmetic Server with HTTP Streaming Transport
Provides basic arithmetic operations: addition and multiplication
"""

from mcp.server.fastmcp import FastMCP

# Initialize FastMCP server
mcp = FastMCP("arithmetic-server")


@mcp.tool()
def arithmetic_addition(a: float, b: float) -> float:
    """Add two numbers together.
    
    Args:
        a: First number
        b: Second number
    
    Returns:
        Sum of a and b
    """
    result = a + b
    return result


@mcp.tool()
def arithmetic_multiplication(a: float, b: float) -> float:
    """Multiply two numbers together.
    
    Args:
        a: First number
        b: Second number
    
    Returns:
        Product of a and b
    """
    result = a * b
    return result


if __name__ == "__main__":
    # Run with HTTP streaming transport
    mcp.run(transport="streamable-http")
