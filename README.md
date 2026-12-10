# Página Galáctica de Cumpleaños ✦

Página estática con temática de vacío espacial minimalista y estrellas animadas, lista para alojar en **GitHub Pages** sin compilación ni dependencias externas.

## Estructura del proyecto

```text
.
├── index.html                   # Estructura principal de la página
├── styles.css                   # Diseño galáctico (glassmorphism y animaciones)
├── app.js                       # Estrellas en canvas, modales, candado y video
├── data.js                      # ★ ARCHIVO PRINCIPAL PARA EDITAR CONTENIDO ★
└── assets/
    ├── images/
    │   └── intro-placeholder.jpg  # Imagen actual de prueba en la pantalla inicial
    ├── audio/
    │   └── bg-music.mp3           # (Pendiente) Música ambiental de fondo
    └── video/
        └── screamer.mp4           # (Pendiente) Video del screamer con audio
```

## Cómo personalizar el contenido

Casi todo se cambia desde **`data.js`**:

1. **Mensaje inicial y textos generales**:
   Edita `pageTitle`, `headerTitle`, `headerSubtitle`, `headerDescription` y la sección `intro` (`title`, `message`, `buttonText`).
   Para separar párrafos dentro de un mensaje, usa `\n\n`.

2. **Imagen de la pantalla inicial**:
   Copia tu imagen en `assets/images/` y actualiza `intro.image` en `data.js` (o reemplaza `assets/images/intro-placeholder.jpg`).

3. **Música de fondo**:
   Guarda tu archivo de audio como `assets/audio/bg-music.mp3` (o cambia la ruta en `backgroundMusic.src` dentro de `data.js`).
   Comenzará automáticamente cuando la persona pulse el botón de la pantalla inicial, e incluirá un botón discreto para silenciar/activar.

4. **Cajitas de recuerdos**:
   Edita la lista `memories` en `data.js`. Puedes agregar o quitar objetos libremente:
   ```js
   {
     name: "Nombre de la persona",
     subtitle: "Apodo o detalle corto (opcional)",
     message: "Sus palabras aquí.\n\nOtro párrafo opcional.",
     image: "", // Opcional: "assets/images/foto.jpg"
   }
   ```

5. **Caja especial (Screamer en video)**:
   Guarda tu video (con audio incluido) en `assets/video/screamer.mp4` (o ajusta `screamer.videoSrc` en `data.js`).
   - La caja especial permanece bloqueada con candado hasta que se hayan abierto **todas** las cajitas de recuerdos.
   - Al abrirla, pausa la música de fondo, reproduce el video a pantalla completa con audio y vuelve automáticamente a las cajitas al terminar.
   - Mientras todavía no exista el archivo `.mp4`, la caja funciona en **modo prueba** para que puedas verificar todo el flujo.

## Cómo subirlo a GitHub Pages

1. Crea un repositorio nuevo en GitHub (por ejemplo `cumple-amigo`).
2. En esta carpeta, vincula tu repositorio y sube los archivos:
   ```bash
   git add .
   git commit -m "Base de pagina galactica de cumpleanos"
   git branch -M main
   git remote add origin https://github.com/TU-USUARIO/TU-REPO.git
   git push -u origin main
   ```
3. En GitHub, ve a **Settings → Pages**.
4. En **Build and deployment**, selecciona:
   - **Source**: `Deploy from a branch`
   - **Branch**: `main` y carpeta `/ (root)`
5. Guarda y espera 1–2 minutos; GitHub te dará el enlace público listo para compartir.
