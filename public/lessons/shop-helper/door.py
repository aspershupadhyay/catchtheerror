"""A door: who's asking? The keys are made up."""
import sys
from mcp.server import MCPServer
from mcp.server.auth.middleware.auth_context import get_access_token
from mcp.server.auth.provider import AccessToken
from mcp.server.auth.settings import AuthSettings

KEYS = {"key-for-zoe": "zoe.moreau@example.com",
        "key-for-emre": "emre.demir@example.com"}

class Door:
    async def verify_token(self, token):
        if token in KEYS:
            return AccessToken(token=token, client_id="chat-app",
                               scopes=["orders"], subject=KEYS[token],
                               resource=f"{HERE}/mcp")

HERE = "http://localhost:8103"
server = MCPServer("Lamp & Wool", token_verifier=Door(), auth=AuthSettings(
    issuer_url="https://login.example.com", required_scopes=["orders"],
    resource_server_url=f"{HERE}/mcp", validate_token_resource=True))

@server.tool()
def my_orders() -> str:
    """The orders of whoever is asking."""
    import csv
    email = get_access_token().subject
    mine = [r for r in csv.DictReader(open("shop/orders.csv", encoding="utf8")) if r["email"] == email]
    return "\n".join(f"{r['order']}: {r['items']}, {r['status']}" for r in mine) or "none"

if __name__ == "__main__":
    server.run("streamable-http", port=8103, json_response=True)
