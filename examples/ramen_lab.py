"""API Arcade. Run with python3 ramen_lab.py. No packages or account needed.
Edit run() to experiment. Each run starts with a brand new practice shop.
All example requests go to an HTTP server on this computer only.
"""
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


def run(base):
    # Find the lowest price among the vegetarian dishes.
    url = base + "/menu?veg=true"
    with urlopen(url, timeout=5) as response:
        dishes = json.load(response)
    cheapest = min(dishes, key=lambda dish: dish["price"])
    print("Found", cheapest["name"])

    # Use the ID returned by the first call in a second call.
    order = {"dish_id": cheapest["id"], "quantity": 3}
    request = Request(
        base + "/orders",
        method="POST",
        headers={"Content-Type": "application/json"},
        data=json.dumps(order).encode("utf-8"),
    )
    with urlopen(request, timeout=5) as response:
        receipt = json.load(response)
        print("Order", receipt["id"], "total in INR", receipt["total"])


# Below is the practice server. You only need to edit run() above.
# For a different API, consult its URL, authorization and schema first.
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from urllib.parse import parse_qsl, urlsplit

MENU = [{"id":1,"name":"Shoyu ramen","price":280,"veg":False},{"id":2,"name":"Miso ramen","price":240,"veg":True},{"id":3,"name":"Veg gyoza","price":120,"veg":True},{"id":4,"name":"Chicken karaage","price":180,"veg":False}]

def order(number, dish, qty):
    return {"id": number, "item": {k: dish[k] for k in ("id", "name", "price")},
            "quantity": qty, "total": dish["price"] * qty}

class Shop(BaseHTTPRequestHandler):
    orders = {101: order(101, MENU[1], 2)}
    counter = 102

    def log_message(self, *args):
        pass

    def reply(self, code, data=None):
        raw = b"" if data is None else json.dumps(data).encode()
        self.send_response(code)
        if raw:
            self.send_header("Content-Type", "application/json")
            self.send_header("Content-Length", str(len(raw)))
        self.end_headers()
        if raw:
            self.wfile.write(raw)

    def error(self, code, message):
        self.reply(code, {"error": message})

    def handle_shop(self):
        url = urlsplit(self.path)
        method = self.command
        path = url.path.strip("/").split("/")
        item_id = None
        if len(path) == 2 and path[1].isdigit():
            item_id = int(path[1])
        elif len(path) != 1:
            return self.error(404, "Unknown path")
        res = path[0]
        query = parse_qsl(url.query, keep_blank_values=True)
        if query and (url.path != "/menu" or query not in [[("veg","true")], [("veg","false")]]):
            return self.error(400, "Use veg=true or veg=false on /menu only")
        if res == "menu":
            if method != "GET":
                return self.error(405, "Use GET on /menu")
            if item_id is not None:
                for dish in MENU:
                    if item_id == dish["id"]:
                        return self.reply(200, dish)
                return self.error(404, "Dish not found")
            filtered = [d for d in MENU if not query or d["veg"] == (query[0][1] == "true")]
            return self.reply(200, filtered)
        if url.path == "/staff":
            if method != "GET":
                return self.error(405, "Use GET on /staff")
            auth = self.headers.get("Authorization", "").split()
            if len(auth) != 2 or auth[0].lower() != "bearer" or auth[1] != "chef-42":
                return self.error(401, "Use the staff demo token")
            return self.reply(200, {"chef": "Mochi", "open_orders": len(self.orders),
                                    "special": "Miso ramen"})
        if res != "orders":
            return self.error(404, "Unknown path")
        if item_id is None:
            if method == "GET":
                return self.reply(200, list(self.orders.values()))
            if method != "POST":
                return self.error(405, "Use GET or POST")
        else:
            if method == "POST":
                return self.error(405, "Use POST on /orders")
            if item_id not in self.orders:
                return self.error(404, "Order not found")
            if method == "GET":
                return self.reply(200, self.orders[item_id])
            if method == "DELETE":
                del self.orders[item_id]
                return self.reply(204)
        try:
            size = int(self.headers.get("Content-Length", "0"))
            if not 0 < size <= 65536:
                return self.error(400, "Expected a small JSON body")
            body = json.loads(self.rfile.read(size))
        except (TypeError, ValueError):
            return self.error(400, "Invalid JSON")
        fields = {"dish_id", "quantity"} if method == "POST" else {"quantity"}
        if not isinstance(body, dict) or set(body) != fields:
            return self.error(422, "Check fields. Expected " + ", ".join(sorted(fields)))
        qty = body["quantity"]
        if type(qty) is not int or not 1 <= qty <= 20:
            return self.error(422, "Use an integer quantity from 1 to 20")
        if method == "POST":
            dish_id = body["dish_id"]
            if type(dish_id) is not int or not 1 <= dish_id <= len(MENU):
                return self.error(422, "Unknown dish ID")
            item_id = Shop.counter
            Shop.counter += 1
        else:
            dish_id = self.orders[item_id]["item"]["id"]
        self.orders[item_id] = order(item_id, MENU[dish_id - 1], qty)
        self.reply(201 if method == "POST" else 200, self.orders[item_id])

    do_GET = do_POST = do_PATCH = do_DELETE = handle_shop

if __name__ == "__main__":
    with HTTPServer(("127.0.0.1", 0), Shop) as server:
        thread = Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            run("http://127.0.0.1:" + str(server.server_port))
        except HTTPError as err:
            print("API error", err.code, err.read().decode())
        except (URLError, TimeoutError) as err:
            print("Connection problem", err)
        finally:
            server.shutdown()
            thread.join()
