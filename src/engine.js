"use strict";

const dishes = [{
  id: 1,
  name: "Shoyu ramen",
  price: 280,
  veg: false
}, {
  id: 2,
  name: "Miso ramen",
  price: 240,
  veg: true
}, {
  id: 3,
  name: "Veg gyoza",
  price: 120,
  veg: true
}, {
  id: 4,
  name: "Chicken karaage",
  price: 180,
  veg: false
}];
function newShop() {
  const order = makeOrder(101, dishes[1], 2);
  return {
    orders: [order],
    next: 102
  };
}
function makeOrder(id, item, quantity) {
  return {
    id,
    item: {
      id: item.id,
      name: item.name,
      price: item.price
    },
    quantity,
    total: item.price * quantity
  };
}
const statuses = {
  200: 'OK',
  201: 'Created',
  204: 'No Content',
  400: 'Bad Request',
  401: 'Unauthorized',
  403: 'Forbidden',
  404: 'Not Found',
  405: 'Method Not Allowed',
  422: 'Unprocessable Content'
};
const methods = {
  GET: 'Read data',
  POST: 'Create a record',
  PATCH: 'Change a field',
  DELETE: 'Remove a record'
};
const story = [{
  name: 'Fetch the menu',
  sprite: 'bowl',
  xp: 50,
  brief: 'Chef Mochi needs the menu for his new app. Send a ~GET~ request to ~/menu~ to see all the dishes.',
  hint: 'A web API lets two programs talk. Your app asks for something in a request, and the server sends back a response. GET means “read”. The endpoint is the address of the resource you want.',
  solution: 'Leave the method on GET. Click Choose endpoint, select /menu, then press Send.',
  win: 'You made an API call! GET asked the shop for data. The 200 status means it worked, and the list below is JSON your app can read.'
}, {
  name: 'Find a dish',
  sprite: 'lens',
  xp: 50,
  brief: 'A customer wants details for dish ~2~. Fetch just that dish using its ID in the URL.',
  hint: 'An ID identifies one item. Add a slash and the ID to the end of a collection path. For example, /menu/4 would return one chicken dish.',
  solution: 'Use GET and enter /menu/2 in the endpoint field. You can type a path or choose one from the list.',
  win: 'The ID in /menu/2 is a path parameter. The response is one JSON object, just what you need for a dish detail page.'
}, {
  name: 'Filter the menu',
  sprite: 'filter',
  xp: 75,
  brief: 'Show only vegetarian dishes. Use ~Params~ to add the filter ~veg=true~ to the menu request.',
  hint: 'A query parameter filters a collection. The URL puts a ? before the first key and an = before its value. You can also type the query directly in the path.',
  solution: 'Use GET /menu. Under Params, type veg as the key and true as the value. Send the request.',
  win: 'The server filtered the menu before sending it back. Search bars, job filters and data pipelines use query parameters the same way.'
}, {
  name: 'Place an order',
  sprite: 'box',
  xp: 75,
  brief: 'Order ~2~ bowls of dish ~2~. Use ~POST~ on ~/orders~ and complete the JSON in ~Body~.',
  hint: 'POST creates an order here. A JSON body carries the details. Keep the field names in double quotes and use numbers without quotes for dish_id and quantity.',
  solution: 'Choose POST and /orders. Set the body to {"dish_id": 2, "quantity": 2} and send.',
  win: '201 Created means the kitchen accepted a new order. The server assigned an ID and calculated the total. Save that ID to look up the order later.',
  start: {
    body: '{\n  "dish_id": 0,\n  "quantity": 0\n}',
    panel: 'body'
  }
}, {
  name: 'Read a receipt',
  sprite: 'receipt',
  xp: 75,
  brief: 'Look up order ~101~ at ~/orders/101~. Read the JSON to find the dish name in Python.',
  hint: 'JSON objects become dictionaries in Python. Each pair of brackets looks up one key. If data contains {"shop":{"city":"Pune"}}, use data["shop"]["city"].',
  solution: 'Send GET /orders/101. In the response, name is inside item, so choose receipt["item"]["name"].',
  win: 'Two dictionary lookups turn nested JSON into the string “Miso ramen”. You can now display it, store it or pass it into another function.'
}, {
  name: 'Edit an order',
  sprite: 'pencil',
  xp: 100,
  brief: 'Order ~101~ needs ~3~ bowls. Update just the ~quantity~ field with a ~PATCH~ request.',
  hint: 'PATCH changes specific fields on an existing resource. Address the individual order and put the changed field in a JSON object in Body.',
  solution: 'Send PATCH /orders/101 with the body {"quantity": 3}.',
  win: 'Only quantity changed in your request. The shop kept the dish and recalculated the total. A profile editor can update one field the same way.',
  start: {
    body: '{\n  "quantity": 2\n}',
    panel: 'body'
  }
}, {
  name: 'Cancel an order',
  sprite: 'bin',
  xp: 100,
  brief: 'The customer changed their mind. Remove order ~101~ from the kitchen queue.',
  hint: 'DELETE removes a resource at a specific address. A successful response may have status 204 and no JSON at all.',
  solution: 'Choose DELETE, use /orders/101 and leave Body empty. Send once.',
  win: '204 No Content means the deletion succeeded. Check for an empty body before asking Python to decode JSON.'
}, {
  name: 'Staff access',
  sprite: 'key',
  xp: 100,
  brief: 'Read ~/staff~ with the demo token ~chef-42~. Send once to see what the server needs.',
  hint: 'Headers carry extra information. This API expects an Authorization header with a value that starts with Bearer, a space and then the demo token. Never paste a real key into a practice tool.',
  solution: 'Send GET /staff with a header named Authorization and the value Bearer chef-42.',
  win: 'The header identified you as staff. The token here is fictional. In a real Python app, read credentials from configuration outside your code.',
  start: {
    path: '/staff'
  }
}, {
  name: 'Debug the order',
  sprite: 'bug',
  xp: 125,
  brief: 'A delivery app is trying to order ~1~ of dish ~4~. Send its broken request and fix the error.',
  hint: 'Read the response message. This API requires exactly the fields dish_id and quantity. A JSON number and a string that looks like a number are different types.',
  solution: 'Keep POST /orders. Change "qty" to "quantity" and remove the quotes around 1. Send {"dish_id": 4, "quantity": 1}.',
  win: 'You fixed a 422 by matching the expected field names and number types. Reading the error body is usually faster than guessing.',
  start: {
    method: 'POST',
    path: '/orders',
    body: '{\n  "dish_id": 4,\n  "qty": "1"\n}',
    panel: 'body'
  }
}, {
  name: 'Dinner rush',
  sprite: 'trophy',
  xp: 150,
  brief: 'Find all vegetarian dishes. Then order ~3~ of the cheapest one and check the bill.',
  hint: 'First filter the menu using a query parameter. Compare the prices and take the id from the cheaper object. Use it in a new order and read total from the response.',
  solution: 'GET /menu?veg=true, then POST /orders with {"dish_id": 3, "quantity": 3}. Finally read total from the receipt.',
  win: 'You linked two calls and read the result. That is the core of an automation script. Open the Python lab to run this workflow on your computer.'
}];
const fresh = () => ({
  method: 'GET',
  path: '',
  params: [],
  headers: [],
  body: '',
  panel: ''
});
const validPairs = rows => rows.filter(([k]) => k.trim()).map(([k, v]) => [k.trim(), v.trim()]);
function parseRequest(d) {
  const [raw, ...more] = d.path.trim().split('?');
  const path = (raw.startsWith('/') || !raw ? '' : '/') + raw;
  const query = new URLSearchParams(more.join('?'));
  for (const [k, v] of validPairs(d.params)) query.append(k, v);
  const headers = Object.fromEntries(validPairs(d.headers).map(([k, v]) => [k.toLowerCase(), v]));
  const method = d.method;
  return {
    method,
    path,
    headers,
    query,
    url: path + (query.size ? '?' + query.toString() : ''),
    body: method === 'POST' || method === 'PATCH' ? d.body.trim() : ''
  };
}
function simulate(shop, req) {
  const {
    method,
    path,
    query,
    headers,
    body
  } = req;
  const result = (status, value) => ({
    status,
    data: value
  });
  const fail = (code, error) => result(code, {
    error
  });
  const allow = (...list) => fail(405, 'Use ' + list.join(' or ') + ' on ' + path + '.');
  const route = /^\/(menu|orders|staff)(?:\/([0-9]+))?$/.exec(path);
  if (!route || route[1] === 'staff' && route[2]) return fail(404, 'Unknown path. Try /menu, /orders or /staff.');
  const family = route[1],
    id = route[2] === undefined ? null : Number(route[2]);
  if (query.size && (family !== 'menu' || id !== null || query.size !== 1 || !['true', 'false'].includes(query.get('veg')))) return fail(400, 'Only /menu accepts a filter here. Use veg=true or veg=false, or clear Params.');
  if (family === 'menu') {
    if (method !== 'GET') return allow('GET');
    if (id !== null) {
      const dish = dishes.find(d => d.id === id);
      return dish ? result(200, dish) : fail(404, 'No dish has that ID. Use GET /menu to see available IDs.');
    }
    return result(200, dishes.filter(d => !query.size || String(d.veg) === query.get('veg')));
  }
  if (family === 'staff') {
    if (method !== 'GET') return allow('GET');
    if (!/^Bearer \S+$/i.test(headers.authorization || '')) return fail(401, 'A staff token is required. In Headers, set Authorization to Bearer followed by a space and your demo token.');
    if (headers.authorization.split(' ')[1] !== 'chef-42') return fail(401, 'Invalid demo token. Check the letters, digits and hyphen.');
    return result(200, {
      chef: 'Mochi',
      open_orders: shop.orders.length,
      special: 'Miso ramen'
    });
  }
  if (id === null && method === 'GET') return result(200, shop.orders.slice());
  if (id === null && method !== 'POST') return allow('GET', 'POST');
  if (id !== null && method === 'POST') return allow('GET', 'PATCH', 'DELETE');
  const idx = shop.orders.findIndex(o => o.id === id);
  if (id !== null && idx < 0) return fail(404, 'Order not found. Use GET /orders for current IDs or reset the shop.');
  if (method === 'GET') return result(200, shop.orders[idx]);
  if (method === 'DELETE') {
    shop.orders.splice(idx, 1);
    return result(204, null);
  }
  if (!body) return fail(400, 'Missing JSON. Open Body to add the fields for this request.');
  let data;
  try {
    data = JSON.parse(body);
  } catch {
    return fail(400, 'Invalid JSON. Check double quotes, commas and braces. Remove any trailing comma.');
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return fail(422, 'Send a JSON object in braces.');
  const expected = method === 'POST' ? ['dish_id', 'quantity'] : ['quantity'];
  if (Object.keys(data).sort().join(',') !== expected.join(',') || Object.keys(data).length !== expected.length) return fail(422, 'Expected exactly ' + expected.join(' and ') + '. Check the field names in Body.');
  const q = data.quantity;
  if (!Number.isInteger(q) || q < 1 || q > 20) return fail(422, 'quantity must be a whole number from 1 to 20. Use a number without quotes.');
  const dish = method === 'POST' ? dishes.find(d => d.id === data.dish_id) : dishes.find(d => d.id === shop.orders[idx].item.id);
  if (!dish) return fail(422, 'dish_id must be a number from the menu. Try 1, 2, 3 or 4.');
  if (method === 'POST') {
    const order = makeOrder(shop.next++, dish, q);
    shop.orders.push(order);
    return result(201, order);
  }
  shop.orders[idx] = makeOrder(id, dish, q);
  return result(200, shop.orders[idx]);
}
function judge(mission, step, req, res) {
  if (res.status >= 400) return 'error';
  const {
      path,
      method,
      query
    } = req,
    read = method === 'GET',
    menu = read && path === '/menu',
    item = read && path === '/menu/2',
    filtered = menu && query.get('veg') === 'true',
    receipt = read && path === '/orders/101';
  const order = (id, n) => res.status === 201 && res.data.item.id === id && res.data.quantity === n;
  if (mission === 4 && receipt) return 'choice';
  if (mission === 9) return !step ? filtered ? 'filtered' : 'retry' : order(3, 3) ? 'bill' : 'retry';
  return [menu && !query.size, item, filtered, order(2, 2), false, method === 'PATCH' && path === '/orders/101' && res.data.quantity === 3, method === 'DELETE' && path === '/orders/101', read && path === '/staff', order(4, 1)][mission] ? 'win' : 'retry';
}
const missed = ['That request worked. The app still needs the full menu. Read /menu without a filter.', 'The goal is one dish with ID 2. Add the ID to the menu path.', 'The shop needs the vegetarian filter. Try veg with the value true on /menu.', 'The ticket should contain two bowls of dish 2. Create it with POST /orders.', 'Fetch one receipt by its order ID, 101.', 'Change the quantity on order 101 to 3 with PATCH. Reset this mission if the order was deleted.', 'Cancel the order using DELETE on /orders/101.', 'Use your demo credentials to read /staff.', 'Create one order for dish 4 with quantity 1.', 'Filter the menu for vegetarian dishes first.'];
