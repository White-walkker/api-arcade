<img src="assets/ramen.png" align="right" width="34%" alt="Chef Mochi serving ramen at a night market">

# API Arcade

A browser game for learning HTTP by running a ramen shop.

The first mission is a single `GET /menu`. By the last one, you have to filter the menu, find the cheapest vegetarian dish, use its ID in a new order, and check the total on the receipt.

**JavaScript · Python · HTTP · JSON**

<br clear="right">

## Play locally

Open `index.html` in your browser. The game includes the art, fonts, and practice API. You can play without an API key or package installation.

For a local web address, run this command from the project folder and open [localhost:8000](http://127.0.0.1:8000).

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

## Try an order

Open **Playground**. Choose `POST` and `/orders`, then put this JSON in **Body**.

```json
{
  "dish_id": 2,
  "quantity": 2
}
```

Press **Send**. Look for `201 Created` and an order ID. Use the returned ID in place of `{id}` below.

| Request | What to check |
| --- | --- |
| `GET /orders/{id}` | The receipt contains two bowls and a total of ₹480. |
| `PATCH /orders/{id}` with `{"quantity": 3}` | The dish stays the same and the total changes to ₹720. |
| `DELETE /orders/{id}` | The server returns `204 No Content` with an empty body. |
| `GET /orders/{id}` | The cancelled order now returns `404 Not Found`. |

## How it works

Each mission starts with its own shop. The playground keeps changes across requests until you reset it or reload. Completed missions, XP, the last selected mission and the sound preference are saved in browser storage when available.

The simulator and mission checks are separate. For example, `GET /menu?veg=false` is valid and returns `200 OK`. The vegetarian mission still asks you to try again because the returned dishes do not meet the goal.

| File | Responsibility |
| --- | --- |
| [src/engine.js](src/engine.js) | Parse requests, validate input, update orders and evaluate the ten missions. |
| [src/app.js](src/app.js) | Render the request builder, responses, hints, progress and playground history. |
| [src/python.js](src/python.js) | Generate runnable Python examples from the request builder. |
| [src/art.js](src/art.js) | Draw the mission icons and response mascot with SVG. |
| [src/style.css](src/style.css) | Responsive layouts, colours and motion preferences. |

## Python lab

The browser simulates HTTP in memory. The [Python lab](examples/ramen_lab.py) starts a temporary server on your computer and makes real HTTP requests to it using the Python standard library.

```sh
python3 examples/ramen_lab.py
```

The program finds Veg gyoza and places an order for three portions. Change the quantity in `run()` to four and check that the total goes from ₹360 to ₹480.

The optional [GitHub profile exercise](examples/github_profile.py) reads a public profile over the internet. Run it separately and try changing the username. Keep real credentials out of the practice fields.

## Run the tests

Use Node.js 20 or newer and Python 3. The tests use built-in libraries and local HTTP requests. No package installation is needed.

```sh
node --test tests/arcade.test.cjs
```

The suite checks the mission rules, status codes, order lifecycle, isolation between shops, asset paths and the generated Python examples.

## Credits

The game was developed with AI assistance. The ramen shop illustration was AI-generated. DM Sans, DM Mono and Space Grotesk are bundled with their [font licenses](assets/fonts/).
