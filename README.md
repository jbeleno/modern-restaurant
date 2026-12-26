# Burdo Neiva — Restaurant SPA

[![CI](https://github.com/jbeleno/modern-restaurant/actions/workflows/ci.yml/badge.svg)](https://github.com/jbeleno/modern-restaurant/actions/workflows/ci.yml)

Sitio web de una sola página para el restaurante **Burdo Neiva**: portada, historia, menú con detalle de cada plato, galería de fotos y datos de contacto. Hecho con React y Vite, sin backend.

**Demo:** [modern-restaurant-xi.vercel.app](https://modern-restaurant-xi.vercel.app/)

## Stack

| Categoría      | Tecnología                                                   |
| -------------- | ------------------------------------------------------------ |
| UI             | React 19                                                     |
| Animaciones    | Transiciones CSS; GSAP 3 en el efecto de color de la galería |
| Build          | Vite 8                                                       |
| Tests          | Vitest + React Testing Library                               |
| Lint y formato | ESLint 10 (con `jsx-a11y`), Prettier, Husky + lint-staged    |
| Hosting        | Vercel                                                       |

## Instalación

Requisitos: Git y Node.js 24 (la versión de `.nvmrc`; como mínimo 24.15, o 22.22.2 en la línea 22) con su npm.

1. Clonar:

   ```bash
   git clone https://github.com/jbeleno/modern-restaurant.git
   cd modern-restaurant
   ```

2. Usar la versión de Node del repo, si tienes `nvm`:

   ```bash
   nvm install
   ```

3. Instalar las dependencias:

   ```bash
   npm ci
   ```

4. Arrancar:

   ```bash
   npm run dev
   ```

5. Comprobar: abre <http://localhost:3000>. Tras la animación de carga aparece la portada «Burdo Neiva».

No hay variables de entorno: no hace falta ningún `.env`.

### Problemas típicos

- **`npm ci` avisa `EBADENGINE`:** tu Node es anterior al mínimo. Instala Node 24.
- **El puerto 3000 está ocupado:** Vite usa el siguiente libre y lo imprime en la terminal. Para elegirlo, `npm run dev -- --port 4000`.

## Scripts

| Comando                 | Qué hace                                   |
| ----------------------- | ------------------------------------------ |
| `npm run dev`           | Servidor de desarrollo (`npm start` igual) |
| `npm run build`         | Build de producción en `dist/`             |
| `npm run preview`       | Sirve el build en local                    |
| `npm test`              | Tests una vez                              |
| `npm run test:watch`    | Tests en modo observación                  |
| `npm run test:coverage` | Tests con cobertura (mínimo 50 %)          |
| `npm run lint`          | ESLint (`lint:fix` corrige)                |
| `npm run format:check`  | Prettier (`format` escribe)                |

El hook `pre-commit` pasa ESLint y Prettier por los archivos de `src/` que vayan en el commit.

## Estructura

```
index.html          Punto de entrada de Vite
public/             Imágenes, favicon, manifest, robots.txt y sitemap.xml
src/
  components/       Secciones de la página y modal del menú
  data/             Contenido del sitio
  hooks/            Carga inicial, scroll, menú móvil, galería
  styles/           Variables CSS
  utils/            Formato de precios y helpers
  App.jsx
  main.jsx
  styles.css        Estilos principales
vite.config.js      Build y tests
vercel.json         Despliegue
```

## Contenido

El sitio se actualiza editando `src/data/`:

| Archivo             | Qué controla                                |
| ------------------- | ------------------------------------------- |
| `siteConfig.js`     | Nombre, dirección, teléfono, redes, horario |
| `menuData.js`       | Categorías, platos y precios                |
| `galleryData.js`    | Fotos de la galería                         |
| `navigationData.js` | Enlaces del menú de navegación              |

Las fotos van en `public/assets/images/`, en AVIF. El horario del JSON-LD está además escrito en `src/components/SEO.js`.

## Qué incluye

- Componentes bajo la portada cargados con `React.lazy` e imágenes con `loading="lazy"`.
- Modal de plato con `role="dialog"`, foco atrapado y cierre con Escape.
- Título, metas Open Graph y Twitter, y JSON-LD de restaurante, escritos en el navegador por `SEO.js`.

## Despliegue

Vercel despliega desde `main` con la configuración de `vercel.json`: preset Vite, salida en `dist/`, todas las rutas a `index.html` y caché de un año para los archivos con hash de `/static/`.

## Licencia

Software propietario para Burdo Neiva.
