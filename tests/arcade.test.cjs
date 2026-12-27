const test = require("node:test");
const assert = require("node:assert/strict");
const { readFileSync, existsSync } = require("node:fs");
const { join } = require("node:path");
const { runInNewContext } = require("node:vm");
const { execFileSync } = require("node:child_process");

const root = join(__dirname, "..");
const read = name => readFileSync(join(root, name), "utf8");

// The same two scripts are loaded in order in the browser, without a bundler.
const source = [read("src/engine.js"), read("src/python.js")].join("\n");
const {
  newShop, fresh, parseRequest, simulate, judge, story,
  dinner, fullScript, scriptBody, liveExample
} = runInNewContext(source + `
  ({ newShop, fresh, parseRequest, simulate, judge, story,
     dinner, fullScript, scriptBody, liveExample })
`, { URLSearchParams });

function request(method, path, extra = {}) {
  return parseRequest({ ...fresh(), method, path, ...extra });
}

const post = (dish_id, quantity) => request("POST", "/orders", {
  body: JSON.stringify({ dish_id, quantity })
});

const exercises = [
  [1, request("GET", "/menu"), 200, "win"],
  [2, request("GET", "/menu/2"), 200, "win"],
  [3, request("GET", "/menu", { params: [["veg", "true"]] }), 200, "win"],
  [4, post(2, 2), 201, "win"],
  [5, request("GET", "/orders/101"), 200, "choice"],
  [6, request("PATCH", "/orders/101", { body: '{"quantity":3}' }), 200, "win"],
  [7, request("DELETE", "/orders/101"), 204, "win"],
  [8, request("GET", "/staff", {
    headers: [["Authorization", "Bearer chef-42"]]
  }), 200, "win"],
  [9, post(4, 1), 201, "win"],
  [10, request("GET", "/menu?veg=true"), 200, "filtered"],
  [10, post(3, 3), 201, "bill", 1]
];

for (const [number, req, code, outcome, step = 0] of exercises) {
  test(`Mission ${number} · ${story[number - 1].name} · ${outcome}`, () => {
    const response = simulate(newShop(), req);
    assert.equal(response.status, code);
    assert.equal(judge(number - 1, step, req, response), outcome);
  });
}

test("A successful HTTP call can still miss the mission goal", () => {
  const req = request("GET", "/menu?veg=false");
  const response = simulate(newShop(), req);
  assert.equal(response.status, 200);
  assert.equal(judge(2, 0, req, response), "retry");
});

test("Filter results drive the final order", () => {
  const shop = newShop();
  const req = request("GET", "/menu", { params: [["veg", "true"]] });
  assert.equal(req.url, "/menu?veg=true");
  const dishes = simulate(shop, req).data;
  assert.equal(dishes.length, 2);
  assert.ok(dishes.every(dish => dish.veg));
  const cheapest = dishes.reduce((a, b) => a.price < b.price ? a : b);
  const order = post(cheapest.id, 3);
  const response = simulate(shop, order);
  assert.equal(response.data.total, 360);
  assert.equal(judge(9, 0, order, response), "retry");
  assert.equal(judge(9, 1, order, response), "bill");
});

test("The same order can be created, read, updated and removed", () => {
  const shop = newShop();
  const call = (method, path, extra) => simulate(shop, request(method, path, extra));
  const order = simulate(shop, post(1, 1)).data;
  const url = "/orders/" + order.id;
  assert.equal(call("GET", url).data.item.name, "Shoyu ramen");
  assert.equal(call("PATCH", url, {body: '{"quantity":2}'}).data.total, 560);
  assert.equal(call("GET", url).data.quantity, 2);
  const removed = call("DELETE", url);
  assert.equal(removed.status, 204);
  assert.equal(removed.data, null);
  assert.equal(call("GET", url).status, 404);
  assert.equal(call("GET", "/orders").data.length, 1);
});

test("A change in one shop never leaks into another", () => {
  const shop = newShop();
  simulate(shop, request("DELETE", "/orders/101"));
  assert.equal(shop.orders.length, 0);
  assert.equal(newShop().orders[0].id, 101);
});

for (const [req, status] of [
  [request("POST", "/orders", {body: "{"}), 400],
  [request("GET", "/menu?veg=maybe"), 400],
  [request("GET", "/staff"), 401],
  [request("GET", "/menu/999"), 404],
  [request("DELETE", "/menu"), 405],
  [post(1, "3"), 422],
  [post(1, 0), 422],
  [post(1, 21), 422],
  [post(99, 1), 422]
]) {
  test(`${status} · ${req.method} ${req.url} ${req.body}`, () => {
    const shop = newShop();
    const response = simulate(shop, req);
    assert.equal(response.status, status);
    assert.ok(response.data.error);
    assert.equal(shop.orders.length, 1);
    assert.equal(shop.next, 102);
  });
}

test("All HTML and CSS assets resolve relative to the repository", () => {
  for (const [, value] of read("index.html").matchAll(/(?:src|href)="([^"#]+)"/g)) {
    assert.ok(existsSync(join(root, value)), value);
  }
  for (const [, value] of read("src/style.css").matchAll(/url\(['"]?([^)'"]+)/g)) {
    assert.ok(existsSync(join(root, "src", value)), value);
  }
});

test("Python files match the game downloads", () => {
  assert.equal(read("examples/ramen_lab.py"), fullScript(dinner));
  assert.equal(read("examples/github_profile.py"), liveExample);
});

function runPython(code) {
  return execFileSync(process.env.PYTHON || "python3", ["-"], {
    input: code, encoding: "utf8", timeout: 10000
  });
}

test("The Python exercise sends two HTTP calls on loopback", () => {
  const result = runPython(fullScript(dinner));
  assert.match(result, /Found Veg gyoza/);
  assert.match(result, /total in INR 360/);
});

test("Generated order and error examples run without packages", () => {
  const created = runPython(fullScript(scriptBody(post(2, 2))));
  assert.match(created, /Status 201/);
  assert.match(created, /New ID 102/);
  const rejected = runPython(fullScript(scriptBody(request("GET", "/staff"))));
  assert.match(rejected, /API error 401/);
});
