# Bunny Catch

A small 3D arcade game for young children: Chef Cluck and his cheeky hens wanted scrambled eggs for breakfast and tipped over the Easter Bunny's cart. Now the Easter eggs are falling all over the land. Catch them in the basket, and do not catch the scrambled egg.

**Play:** https://johnnyffm.github.io/bunny-catch/

It can be installed as an app from the browser menu ("Install" / "Add to Home Screen") and then runs fullscreen and offline. Nothing is loaded from any other address: the fonts are part of the game.

- 15 levels in 5 worlds (Flower Meadow, Blossom Wood, Sunny Farm, Windy Hills, Moonlit Garden), with an intro and an ending film
- Painted eggs count one point, chocolate bunnies two, golden eggs five
- Power-ups: big basket, magnet, umbrella, slow motion, little chick (steers for you), double points, carrot turbo, hop fever
- A missed egg costs nothing; only scrambled egg costs a heart. Stars are for staying clean.
- English and German, with spoken lines

Bunny Catch is a sister game of Santa Catch and shares its structure.

## Development

- `src/` holds the game: `index.html`, `style.css` and the scripts, which are joined in file-name order.
- `node build.js` writes the installable version into `docs/`, which GitHub Pages serves, and raises the version number (`--keep` leaves it).
- Spoken lines: `node voice-lines.js`, then `python make-voice.py` (needs `pip install edge-tts`), then build. The voices are trial voices and need replacing before any paid release.
- Icons: `node build.js --keep`, `node make-icons.js`, `node build.js --keep` (the icon is a picture of the game itself, `docs/index.html#icon`).
- `docs/index.html#lv7` starts level 7 directly, `#intro` and `#ending` play the films, `?lang=de` or `?lang=en` sets the language.

## Copyright

© 2026 JohnnyFFM. All rights reserved.

The source is public so the game can be hosted here. No licence is granted to copy, modify or redistribute the code, the name, the characters or the artwork.

Third-party: [three.js](https://threejs.org) r128 (MIT licence), bundled as `docs/three.min.js`. The fonts Lilita One and Nunito (SIL Open Font Licence) are bundled in `fonts/`. The music is synthesised in the browser from public-domain melodies ("Alle Vögel sind schon da", "Kuckuck, Kuckuck, ruft's aus dem Wald", and a tune after Grieg's "Morning Mood").
