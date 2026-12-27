"""Read one public GitHub profile. Requires internet access."""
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
