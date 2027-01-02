# Game Night

The menu for our TV and phone party games. Each game is its own project:
[The Way Out](https://github.com/djamriska/the-way-out), [Deep Dig](https://github.com/djamriska/deep-dig), [Summit](https://github.com/djamriska/summit), [Castle Siege](https://github.com/djamriska/castle-siege), [Panic Room](https://github.com/djamriska/panic-room), [Blind Heist](https://github.com/djamriska/blind-heist), [Handlers](https://github.com/djamriska/handlers), [The Way Out: Remastered](https://github.com/djamriska/the-way-out-remastered), [War Council](https://github.com/djamriska/war-council), [Doodle Duel](https://github.com/djamriska/doodle-duel), and Doodle Turns, which lives in this project's `doodle-turns` folder.

## Preview pages
Each game has a page with screenshots, rules and who it suits, such as https://djamriska.github.io/game-night/summit.html. The menu also shows a code guests can scan to look through the games on their own phones.

## The relay
Some cellular networks block the direct link between a phone and the TV. `relay.json` holds the address of a backup relay that all ten games use. To change it, replace `url` with your Metered address: `https://YOURAPP.metered.live/api/v1/turn/credentials?apiKey=YOURKEY`. Use a TURN credential's API key, never the account's Secret Key, because anyone can read this file.

## On the web
Turn on GitHub Pages in every project (Settings, then Pages, "Deploy from a branch", `main`, `/ (root)`). The menu is then at https://djamriska.github.io/game-night/

## From a laptop
```
mkdir games && cd games
git clone https://github.com/djamriska/game-night.git
./game-night/get-all.sh
python3 -m http.server 8080
```
Then open `http://YOUR-WIFI-ADDRESS:8080/game-night/`. On a Mac, `ipconfig getifaddr en0` shows the address. Run `get-all.sh` again any time to update.

## Adding a game
Add an entry to `games.js`. It fills in both the menu and the game's preview page. The notes at the top of that file say which pictures it needs.
