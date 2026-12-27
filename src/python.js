"use strict";

// Complete, downloadable Python practice lab. It talks to a disposable loopback server.
const trainingServer = String.raw`
# Below is the practice server. You only need to edit run() above.
# For a different API, consult its URL, authorization and schema first.
from http.server import BaseHTTPRequestHandler, HTTPServer
from threading import Thread
from urllib.parse import parse_qsl, urlsplit

MENU = ${JSON.stringify(dishes).replaceAll('true', 'True').replaceAll('false', 'False')}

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
`;
const dinner = `# Find the lowest price among the vegetarian dishes.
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
    print("Order", receipt["id"], "total in INR", receipt["total"])`;
function scriptBody(req) {
  const hdr = {
    ...req.headers
  };
  let prepare = '',
    args = '',
    tail = '';
  if (req.body) {
    if (!hdr['content-type']) hdr['content-type'] = 'application/json';
    try {
      const literal = JSON.stringify(JSON.parse(req.body)).replace(/"(?:\\.|[^"\\])*"|true|false|null|[,:]/g, s => ({
        true: 'True',
        false: 'False',
        null: 'None',
        ',': ', ',
        ':': ': '
      })[s] || s);
      prepare = `payload = ${literal}\n`;
      args = '\n    data=json.dumps(payload).encode("utf-8"),';
    } catch {
      args = `\n    data=${JSON.stringify(req.body)}.encode("utf-8"),`;
    }
  }
  if (req.path === '/orders/101' && req.method === 'GET') tail = '\n    receipt = data\n    print(receipt["item"]["name"])';
  if (req.path === '/menu' && req.method === 'GET') tail = '\n    for dish in data:\n        print(dish["name"], dish["price"])';
  if (req.method === 'POST') tail = '\n    print("New ID", data["id"])';
  return `${prepare}request = Request(
    base + ${JSON.stringify(req.url || '/menu')},
    method="${req.method}",${Object.keys(hdr).length ? '\n    headers=' + JSON.stringify(hdr) + ',' : ''}${args}
)
with urlopen(request, timeout=5) as response:
    print("Status", response.status)${req.method === 'DELETE' ? '' : '\n    data = json.load(response)\n    print(data)' + tail}`;
}
function fullScript(part) {
  return `"""API Arcade. Run with python3 ramen_lab.py. No packages or account needed.
Edit run() to experiment. Each run starts with a brand new practice shop.
All example requests go to an HTTP server on this computer only.
"""
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError


def run(base):
${part.split('\n').map(line => line ? '    ' + line : '').join('\n')}

${trainingServer}`;
}
function downloadPython(body, live = false) {
  const blob = new Blob([live ? body : fullScript(body)], {
    type: 'text/plain;charset=utf-8'
  });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = live ? 'github_profile.py' : 'ramen_lab.py';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 3000);
}
const liveExample = `"""Read one public GitHub profile. Requires internet access."""
import json
from urllib.request import Request, urlopen
from urllib.error import HTTPError, URLError

username = "octocat"
request = Request(
    "https://api.github.com/users/" + username,
    method="GET",
    headers={"Accept": "application/vnd.github+json",
             "User-Agent": "api-arcade-python-lab"},
)
try:
    with urlopen(request, timeout=10) as response:
        profile = json.load(response)
        print("Status", response.status)
        print("Username", profile["login"])
        print("Public repos", profile["public_repos"])
except HTTPError as error:
    print("HTTP", error.code, error.reason)
    if error.code == 404:
        print("Check the username.")
except (URLError, TimeoutError) as error:
    print("Connection problem", error)
`;
