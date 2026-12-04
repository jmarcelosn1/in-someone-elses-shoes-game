# Na Pele do Outro ("In Someone Else's Shoes")

A pixel-art narrative browser game about **bullying**, made for a school presentation. The player lives a few days in someone else's shoes — at work, online and in everyday situations — and feels the consequences of each choice.

The game itself is in Brazilian Portuguese, since it was made for a Brazilian audience.

## Highlights

- **Single-file build** — every image and sound is embedded into `index.html` as data URIs, so the game runs fully offline from one file.
- **Hand-made pixel art** — characters are assembled from separate body parts (head, torso, arms, legs) with an expression system (`cabecas.js`, `corpos.js`, `expressoes.js`).
- **Scripted scenes** — office, meeting room, bedroom, park, beach and more, each with its own small animation script.
- **Zero dependencies** — plain HTML, CSS and JavaScript (Canvas), plus a few Node.js build scripts.

## Running locally

```bash
node servidor.js        # http://localhost:5178
```

Or simply open `index.html` in a browser.

## Building

`jogo-fonte.html` is the source. To regenerate the single-file game:

```bash
node construir.js       # writes index.html with all assets embedded
```

## Project structure

```
jogo-fonte.html      game source (HTML + JS)
index.html           built single-file game
construir.js         build script (embeds assets)
servidor.js          tiny local static server
cabecas.js, corpos.js, expressoes.js   character sprite generation
*.js (others)        scene and asset retouching scripts
assets/              backgrounds, sprites and sounds
publicar/            deployment copy (Cloudflare Pages)
slides-na-pele-do-outro.pdf   presentation slides
```

## Credits

Created by [João Marcelo](https://github.com/jmarcelosn1) and classmates as a school project.
