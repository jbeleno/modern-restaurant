# Burdo Neiva — Restaurant SPA

[![CI](https://github.com/jbeleno/modern-restaurant/actions/workflows/ci.yml/badge.svg)](https://github.com/jbeleno/modern-restaurant/actions/workflows/ci.yml)

Sitio web de una sola página para el restaurante **Burdo Neiva**: el patio, la carta con sus precios, el lugar, el equipo y la reserva. Hecho con React y Vite, sin backend.

**Demo:** [modern-restaurant-xi.vercel.app](https://modern-restaurant-xi.vercel.app/)

![Portada de Burdo: el patio de noche, la cara de piedra que pide silencio, un cuenco servido y el letrero «Falta usted» encendido](docs/capturas/portada.jpg)

| La carta                                                                                       | El lugar                                                                                      | La reserva                                                                           |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| ![La carta en el móvil, con un plato que pasa por delante del título](docs/capturas/carta.jpg) | ![El recorrido por el lugar en el móvil, con los faroles encendidos](docs/capturas/lugar.jpg) | ![La reserva en el móvil, con el patio a la hora elegida](docs/capturas/reserva.jpg) |

## Qué hace

- **La hora del patio:** en la portada, un control lleva el patio de la mañana a la noche: cae la luz, se encienden los faroles y prende el letrero. Al reservar, el patio se ve a la hora de la mesa.
- **Carta** con precios, ingredientes y secciones. Es texto, no un PDF ni una foto.
- **La cuenta:** apunta platos y calcula el total, la propina voluntaria y lo que toca por persona.
- **Reserva** en cuatro respuestas (día, hora, cuántos y nombre), desde cualquier punto de la página. Se puede cambiar, cancelar, deshacer y llevar al calendario.
- **Cuándo abre**, a la hora de Neiva y no a la del visitante.
- **Sin JavaScript** se leen la portada, la carta, el lugar, el horario y el contacto. Sin WebGL o con movimiento reducido, el patio es una foto fija.

Es una demostración sin servidor: la reserva y la cuenta se guardan en el navegador, y el restaurante no las recibe. La página lo dice donde se reserva.

La dirección, el teléfono y el correo son **datos de ejemplo**, y los platos y precios, de muestra. Van rotulados, sin enlace y fuera de los datos estructurados.

## Stack

| Categoría      | Tecnología                                                          |
| -------------- | ------------------------------------------------------------------- |
| UI             | React 19 y CSS Modules, sin librería de componentes ni de animación |
| Patio          | WebGL 2 sin librerías, con una foto de reserva                      |
| Lenguaje       | TypeScript estricto                                                 |
| Datos          | Zod: contenido validado al compilar, lo guardado validado al leer   |
| Build          | Vite 8 con prerenderizado estático                                  |
| Tests          | Vitest y React Testing Library; Playwright y axe en Chrome          |
| Lint y formato | ESLint 10 con tipos y `jsx-a11y`, Prettier, Husky y lint-staged     |
| Hosting        | Vercel                                                              |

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

5. Comprobar: abre <http://localhost:3000>. Aparece el patio con la cara de piedra y el letrero «Falta usted».

No hay variables de entorno: no hace falta ningún `.env`.

### Problemas típicos

- **`npm ci` avisa `EBADENGINE`:** tu Node es anterior al mínimo. Instala Node 24.
- **El puerto 3000 está ocupado:** Vite usa el siguiente libre y lo imprime en la terminal. Para elegirlo, `npm run dev -- --port 4000`.

## Scripts

| Comando                 | Qué hace                                                     |
| ----------------------- | ------------------------------------------------------------ |
| `npm run dev`           | Servidor de desarrollo                                       |
| `npm run build`         | Compila y prerenderiza en `dist/`                            |
| `npm run preview`       | Sirve el build en local                                      |
| `npm test`              | Tests una vez (`test:watch`, en observación)                 |
| `npm run test:coverage` | Tests con cobertura mínima (90 % de líneas, 85 % de ramas)   |
| `npm run test:browser`  | Tests en Chrome, en móvil y escritorio, contra `dist/`       |
| `npm run typecheck`     | Comprueba los tipos                                          |
| `npm run lint`          | ESLint (`lint:fix` corrige)                                  |
| `npm run format:check`  | Prettier (`format` escribe)                                  |
| `npm run images`        | Vuelve a generar las fotos por tamaños a partir de `photos/` |

`npm run test:browser` necesita Google Chrome instalado y un `npm run build` hecho antes.

El hook `pre-commit` pasa ESLint y Prettier por los archivos que vayan en el commit.

## Estructura

```
photos/             Fotos originales
public/             Iconos, manifest e imagen para compartir
scripts/            Generación de fotos y prerenderizado
src/
  content/          Datos del restaurante, carta y su validación
  domain/           Reglas sin interfaz: horario, reservas, cuenta, dinero, calendario
  features/         Una carpeta por zona: portada, caldero, carta, lugar, reserva…
  lib/              Almacén local, movimiento, visibilidad y WebGL
  photos/           Fotos generadas y su índice
  seo/              Metadatos, datos estructurados, robots y sitemap
  styles/           Variables, fuentes y estilos base
  ui/               Piezas reutilizables: botones, fichas, contador, hoja, foto, neón, vaho
tests/              Mismas carpetas que src/, y browser/ para Chrome
```

Las capas y el modelo de datos están en [docs/arquitectura.md](docs/arquitectura.md).

## Cambiar el contenido

| Qué                                                    | Dónde                        |
| ------------------------------------------------------ | ---------------------------- |
| Nombre, dominio, contacto, horario y reglas de reserva | `src/content/restaurant.ts`  |
| Secciones, platos, precios e ingredientes              | `src/content/menu.ts`        |
| Frases de la casa y textos de las fotos                | `src/content/house.ts`       |
| Fotos                                                  | `photos/` y `npm run images` |

- Cuando un dato de contacto sea el real, cambia su `sample` a `false`: pierde el rótulo, gana el enlace y entra en los datos estructurados.
- El dominio se escribe una vez, en `url`. De ahí salen la URL canónica, `robots.txt` y `sitemap.xml`.
- Si un dato no cumple el modelo (un plato repetido, un precio con decimales), el build falla y dice cuál.

## Despliegue

Vercel despliega desde `main` con `vercel.json`: salida en `dist/`, cabeceras de seguridad, caché de un año para `/static/` y `404.html` para las rutas que no existen.

## Fotos y fuentes

Las fotos son del restaurante y no son de uso libre. Autores, retoques y licencias, en [docs/creditos.md](docs/creditos.md).

## Licencia

Software propietario para Burdo Neiva.
