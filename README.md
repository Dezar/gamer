# Gamer

Free browser games. Each game is a single HTML file with no build step, so the repo can be served as-is by any static host (GitHub Pages, Netlify, Cloudflare Pages).

## Games

| Game | Folder | Type |
| --- | --- | --- |
| Holdout | [`holdout/`](holdout/) | Zombie tower defense |
| Horde Lane | [`squadrun/`](squadrun/) | Squad action |
| Ringfort | [`ringfort/`](ringfort/) | Survival |
| Sporeline | [`sporeline/`](sporeline/) | Colony strategy |
| Shardlands | [`shardlands/`](shardlands/) | Territory conquest |
| Pod Hop | [`podhop/`](podhop/) | Commuter puzzle |
| Sudoku | [`sudoku/`](sudoku/) | Number puzzle |

The home page (`index.html`) links to every game.

## Play locally

Open `index.html` in a browser, or run a tiny server from the repo folder:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Adding a game

1. Make a new folder named after the game, with the game in `index.html`.
2. Add a card for it in the root `index.html` and a row in the table above.
