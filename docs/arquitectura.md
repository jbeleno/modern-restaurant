# Arquitectura

Una página estática. El build escribe el HTML completo; en el navegador, React lo hidrata y añade lo que depende de la hora o de lo guardado.

## Capas

```mermaid
flowchart TD
  features["features/ (zonas de la página)"] --> ui["ui/ (piezas)"]
  features --> lib["lib/ (almacén, reloj)"]
  features --> content["content/ (datos)"]
  features --> domain["domain/ (reglas)"]
  content --> domain
  seo["seo/"] --> content
  prerender["entry-server.tsx + scripts/prerender.mjs"] --> features
  prerender --> seo
```

- `domain/` no conoce React ni el navegador. Recibe la hora como dato (`Clock`), así que se prueba con fechas fijas.
- `content/` son datos con tipo. `content/schema.ts` los valida en los tests y al prerenderizar; el validador no viaja al navegador.
- `features/` junta las dos cosas. Cada componente tiene su módulo CSS y solo usa variables de `styles/tokens.css`.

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

- **Prerenderizado propio, sin framework.** Es una sola página; `react-dom/static` y un script de 25 líneas bastan.
- **La hora no se hornea.** El servidor de build no sabe cuándo se verá la página: «Abierto ahora», los días y las horas se pintan al hidratar.
- **Fecha y hora locales del restaurante.** Una reserva guarda `2026-12-31` y `20:00`, no un instante; solo se convierte a UTC al exportar el `.ics`.
- **Precios en pesos enteros.** El peso no se usa con decimales y así no hay errores de redondeo.
- **CSS dentro del HTML.** La hoja pesa menos de 20 KB y la primera pintura no espera otra petición.
- **Datos de ejemplo marcados en el modelo** (`sample`), no en la interfaz: ningún componente puede enlazar por descuido un teléfono inventado.
