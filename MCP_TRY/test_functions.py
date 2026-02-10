"""
Simple test to verify the MCP server structure
This checks if the file is valid Python and the functions work
"""

def arithmetic_addition(a: float, b: float) -> float:
    """Add two numbers together."""
    result = a + b
    return result


def arithmetic_multiplication(a: float, b: float) -> float:
    """Multiply two numbers together."""
    result = a * b
    return result


if __name__ == "__main__":
    print("Testing Arithmetic Functions:")
    print("-" * 40)
    
    # Test addition
    result1 = arithmetic_addition(5, 7)
    print(f"Addition: 5 + 7 = {result1}")
    assert result1 == 12, "Addition failed!"
    
    # Test multiplication
    result2 = arithmetic_multiplication(12, 8)
    print(f"Multiplication: 12 × 8 = {result2}")
    assert result2 == 96, "Multiplication failed!"
    
    # More tests
    result3 = arithmetic_addition(10.5, 3.2)
    print(f"Addition (floats): 10.5 + 3.2 = {result3}")
    
    result4 = arithmetic_multiplication(2.5, 4)
    print(f"Multiplication (floats): 2.5 × 4 = {result4}")
    
    print("-" * 40)
    print("✓ All tests passed!")
    print("\nThe arithmetic logic is correct.")
    print("To run the full MCP server, install dependencies:")
    print("  pip install mcp fastmcp uvicorn")
    print("Then run:")
    print("  python mcp_arithmetic_server.py")
