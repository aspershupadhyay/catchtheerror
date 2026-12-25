import asyncio
import re
from itertools import cycle

from mcp import Client

copies = cycle(["http://localhost:8101/mcp", "http://localhost:8102/mcp"])

async def use(tool, **given):
    async with Client(next(copies)) as client:
        said = (await client.call_tool(tool, given)).content[0].text
    print(f"{tool}: {said}")
    return said

async def main():
    basket = re.search(r"basket (\w+)", await use("new_basket"))[1]
    for product in ("L04", "B02", "A05"):
        await use("add", basket=basket, product=product)

asyncio.run(main())
