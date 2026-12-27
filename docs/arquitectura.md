# Arquitectura

Una página estática. El build escribe el HTML completo; en el navegador, React lo hidrata y añade lo que depende de la hora o de lo guardado.

## Capas

```mermaid
flowchart TD
  features["features/ (zonas de la página)"] --> ui["ui/ (piezas)"]
  features --> lib["lib/ (almacén, movimiento, WebGL)"]
  features --> content["content/ (datos)"]
  features --> domain["domain/ (reglas)"]
  content --> domain
  seo["seo/"] --> content
  prerender["entry-server.tsx + scripts/prerender.mjs"] --> features
  prerender --> seo
```

- `domain/` no conoce React ni el navegador. Recibe la hora como dato (`Clock`), así que se prueba con fechas fijas.
- `content/` son datos con tipo. `content/schema.ts` los valida en los tests y al prerenderizar; el validador no viaja al navegador.
- `features/` junta las dos cosas, una carpeta por zona: `cover`, `caldero`, `menu`, `place`, `booking`, `order`, `site` y `missing`. `patio/` es la escena que comparten la portada, los postres, la reserva y la 404. Cada componente tiene su módulo CSS y solo usa variables de `styles/tokens.css`.

## La hora del patio

```mermaid
flowchart LR
  dial["TimeDial (portada)"] --> picked["pickedHour (almacén en memoria)"]
  picked --> scene["patio/scene.ts"]
  light["domain/light.ts: minutos a luz"] --> scene
  picked --> draft["booking/draft.ts: hora propuesta"]
  draft --> window["PatioWindow: el patio a la hora de la mesa"]
```

- `domain/light.ts` convierte una hora en luz (cuánta queda de día, cuánto alumbran los faroles, cuánto prende el neón). No sabe quién la pinta.
- `usePatio` pide la escena WebGL después de la primera imagen. La primera imagen es siempre un `<img>` ya compuesto.
- El bucle de dibujo se para fuera de pantalla y con la pestaña oculta.
- Sin WebGL 2, con una GPU por software o con movimiento reducido, la hora se cuenta fundiendo dos fotos.
- La hora solo manda donde sirve: en la portada y en la reserva. El resto de la página es de noche.

## Modelo de datos

```mermaid
erDiagram
  RESTAURANT ||--|{ SHIFT : "hours (por día, o cerrado)"
  RESTAURANT ||--|| BOOKING_POLICY : booking
  RESTAURANT ||--|{ CONTACT : "street, phone, email"
  MENU_SECTION ||--|{ DISH : dishes
  ORDER }o--o{ DISH : "quantities (id: cantidad)"
  BOOKING_POLICY ||..o{ RESERVATION : "limita"

  SHIFT { time opens  time closes }
  CONTACT { string value  boolean sample }
  BOOKING_POLICY { int horizonDays  int slotMinutes  int leadMinutes  int lastSeatingMinutes  int stayMinutes  int maxParty }
  MENU_SECTION { slug id PK  string title }
  DISH { slug id PK  string name  int price "pesos"  string[] ingredients  boolean featured }
  ORDER { int people  boolean withTip }
  RESERVATION { uuid id PK  datetime createdAt  date date  time time  int party  string name }
```

`ORDER` y `RESERVATION` viven en `localStorage` (`burdo:order:v1` y `burdo:reservation:v1`). Al leerlos se validan: si no cumplen el esquema, se descartan. Un plato que ya no está en la carta no se cobra.

## Decisiones

- **Prerenderizado propio, sin framework.** Es una sola página; `react-dom/static` y un script corto bastan.
- **La hora no se hornea.** El servidor de build no sabe cuándo se verá la página: «Abierto ahora», los días y las horas se pintan al hidratar.
- **Fecha y hora locales del restaurante.** Una reserva guarda `2026-12-31` y `20:00`, no un instante; solo se convierte a UTC al exportar el `.ics`.
- **Precios en pesos enteros.** El peso no se usa con decimales y así no hay errores de redondeo.
- **CSS dentro del HTML.** La primera pintura no espera otra petición. La hoja sale del build de servidor, el único que incluye la 404; el prerenderizado falla si una clase del HTML no tiene regla.
- **Un solo borrador de reserva.** La hoja que se abre desde cualquier punto y la última sección leen el mismo borrador: lo elegido en una está en la otra.
- **Movimiento con CSS donde el navegador lo permite.** Los platos que pasan y las luces del equipo siguen el scroll con `animation-timeline`; sin soporte o con movimiento reducido queda el estado final, quieto.
- **WebGL sin librería.** Son dos pases (patio y faroles) y pesan menos que cualquier motor 3D.
- **Datos de ejemplo marcados en el modelo** (`sample`), no en la interfaz: ningún componente puede enlazar por descuido un teléfono inventado.

## Pruebas

- `tests/` (Vitest y jsdom): reglas, contenido, prerenderizado, cada zona de la página y la escena con un WebGL de mentira.
- `tests/browser/` (Playwright, en móvil y escritorio, contra `dist/`): axe por tramos, en las hojas y en la 404; la portada en siete tamaños; reservar de punta a punta; sin JavaScript, y sin GPU. La prueba con GPU solo corre en macOS.
