# Arbolito Interactivo de Navidad ❄

Página estática navideña adaptada para **celular y PC**, con efecto de nieve, mensaje inicial y un arbolito de Navidad con regalos interactivos. Al tocar cada regalo se reproduce su canción, se muestra el enlace directo y un texto editable con el porqué.

Lista para alojar en **GitHub Pages** sin compilación ni dependencias externas.

## Estructura del proyecto

```text
.
├── index.html                   # Estructura principal de la página
├── styles.css                   # Diseño invernal nocturno y responsivo
├── app.js                       # Efecto de nieve, transiciones y reproductor
├── data.js                      # ★ ARCHIVO PRINCIPAL PARA EDITAR CONTENIDO ★
└── assets/
    ├── audio/                   # Coloca aquí tus archivos .mp3/.ogg de cada canción
    └── images/
        └── christmas/           # Assets gratuitos descargados para el árbol y regalos
```

## Cómo personalizar el contenido (`data.js`)

Todo el contenido editable está en **`data.js`** dentro de `window.CHRISTMAS_CONFIG`:

1. **Portada y mensaje inicial (`entry` e `intro`)**:
   Edita `intro.badge`, `intro.title`, `intro.message` (usa `\n\n` para separar párrafos) y `intro.buttonText`. Si quieres mostrar una imagen debajo del mensaje inicial, coloca su ruta en `intro.image`.

2. **Arbolito y regalos (`scene` y `gifts`)**:
   - Cada objeto dentro de `gifts` representa un regalo bajo el árbol:
     ```js
     {
       label: "Regalo 1",
       image: "assets/images/christmas/gift-svgrepo1.svg",
       songTitle: "Nombre de la canción",
       artist: "Artista",
       audioSrc: "assets/audio/cancion-1.mp3",
       songUrl: "https://open.spotify.com/track/...",
       songLinkLabel: "Escuchar en Spotify",
       reason: "Aquí escribes el porqué elegiste esta canción.",
     }
     ```
   - Si agregas `audioSrc` (por ejemplo un `.mp3` dentro de `assets/audio/`), se reproduce automáticamente al abrir el regalo con controles de pausa, progreso y volumen.
   - Si dejas `audioSrc` vacío y pones un enlace de **Spotify** o **YouTube** en `songUrl`, la página genera automáticamente el reproductor embebido además de mostrar el botón con el enlace directo.

3. **Cambiar entre los assets incluidos**:
   En `assets/images/christmas/` ya tienes varias opciones descargadas de repositorios gratuitos (SVG Repo, Wikimedia Commons y Microsoft FluentUI Emoji):
   - Árboles: `tree-svgrepo1.svg`, `tree-fluent.png`, `tree-wiki.svg`
   - Regalos: `gift-svgrepo1.svg`, `gift-svgrepo3.svg`, `gift-svgrepo4.svg`, `gift-fluent.png`

## Cómo subirlo a GitHub Pages

```bash
git add .
git commit -m "Version navidena interactiva"
git push
```

Luego en GitHub ve a **Settings → Pages** y verifica que apunte a la rama `main` y carpeta `/ (root)`.
