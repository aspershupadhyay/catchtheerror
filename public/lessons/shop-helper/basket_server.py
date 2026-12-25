import csv
import sys
from uuid import uuid4

from mcp.server import MCPServer

NAME, PORT = sys.argv[1], int(sys.argv[2])
server = MCPServer("Lamp & Wool")
products = {row["id"]: row for row in
            csv.DictReader(open("shop/products.csv", encoding="utf8"))}
baskets = {}

@server.tool()
def new_basket() -> str:
    """Start a basket. Gives back its number."""
    number = uuid4().hex[:6]
    baskets[number] = []
    return f"basket {number}, from copy {NAME}"

@server.tool()
def add(basket: str, product: str) -> str:
    """Put a product, such as L03, in a basket."""
    if basket not in baskets:
        return f"copy {NAME} doesn't know a basket {basket}"
    baskets[basket].append(product)
    total = sum(int(products[p]["price"]) for p in baskets[basket])
    return f"{len(baskets[basket])} in it, {total} euros, from copy {NAME}"

if __name__ == "__main__":
    server.run("streamable-http", port=PORT, json_response=True)
