# Video kit: four design directions

One story (a made-up product, Northwind, that claims to be right 99% of the time) told in four looks.

| Look | Source | Render |
|---|---|---|
| Cinematic desk | `scene.py` + `ui/` (Blender Cycles) | `film.sh <assets> <work> out.mp4` |
| Colour field | `styles/field.html` | `node styles/render.js field out.mp4` |
| Evidence board | `styles/board.html` | `node styles/render.js board out.mp4` |
| Dark data | `styles/data.html` | `node styles/render.js data out.mp4` |

- The screens in `ui/` are real interfaces: edit the text in the HTML and every look that uses them updates.
- Every page is a function of time (`seek(t)`), so any frame can be redrawn.
- `film.sh` reads screen frames from `<work>/../ui/<screen>` (made with `ui/shoot.js` at 24 fps); its header lists
  the free Poly Haven assets it needs.
- Fonts (Inter, Inter Tight, Archivo, Newsreader) are under the SIL Open Font License.
- The 87% to 99.6% range in Dark data is the 95% Wilson interval for 39 correct out of 40.
