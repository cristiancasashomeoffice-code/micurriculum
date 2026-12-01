# micurriculum

Sitio web personal de **Cristian Casas** + proyecto demo de catálogo de bebidas.
Todo en HTML, Tailwind CSS y JavaScript puro, sin frameworks ni backend.

- **Repositorio:** https://github.com/cristiancasashomeoffice-code/micurriculum
- **Rama principal:** `main`
- **Demo:** `Bebidas del Valle` — catálogo de bebidas con filtros, búsqueda y carrito.

---

## Estado del proyecto

| Ítem | Estado |
| --- | --- |
| Repositorio creado | ✅ |
| README documentado | ✅ |
| Estructura base del sitio | ✅ |
| Catálogo de bebidas (demo) | ✅ |
| Contenido del CV | ⬜ Pendiente |
| Publicación (GitHub Pages) | ⬜ Pendiente |

## Estructura del repositorio

```text
micurriculum/
├── index.html              # Página principal (Bebidas del Valle)
├── assets/
│   ├── css/
│   │   └── styles.css      # Ajustes finos sobre Tailwind
│   └── js/
│       ├── products.js     # Datos del catálogo (19 bebidas, 6 categorías)
│       └── app.js          # Filtros, búsqueda, orden, carrito y modal
└── README.md               # Documentación e historial de cambios
```

## Qué incluye la página

- **Catálogo de 19 productos** en 6 categorías: gaseosas, cervezas, vinos,
  jugos, aguas y energizantes.
- **Buscador** por nombre, categoría o descripción.
- **Filtros por categoría** y **orden** (precio, nombre, mejor valorados).
- **Carrito lateral** con cantidades, subtotal, persistencia en
  `localStorage` y botón de pedido simulado.
- **Modal de detalle** por producto.
- **Responsive** (1 a 4 columnas según el ancho) y notificaciones tipo toast.

## Cómo verla

**Opción 1 (rápida):** abrir `index.html` con doble clic en el navegador.

**Opción 2 (servidor local):**

```bash
# desde la carpeta del repo
python -m http.server 8123
# luego abrir http://localhost:8123
```

> Tailwind se carga por CDN, así que la página necesita conexión a internet.
> Para producción conviene compilar Tailwind con su CLI.

## Tecnologías

| Tecnología | Uso |
| --- | --- |
| HTML5 semántico | Estructura de la página |
| Tailwind CSS (CDN) | Estilos, grilla y responsive |
| JavaScript ES6 | Render del catálogo, filtros y carrito |
| `localStorage` | Persistencia del carrito entre visitas |

## Próximos pasos

- [ ] Reemplazar los emojis de las tarjetas por fotos reales de producto.
- [ ] Sumar el contenido del currículum (formación y experiencia).
- [ ] Compilar Tailwind para no depender del CDN.
- [ ] Publicar el sitio con GitHub Pages.

---

## Historial de cambios

### 2026-12-01 — Catálogo de bebidas

- Se crea `index.html` con la página **Bebidas del Valle**.
- Se agrega `assets/js/products.js` con 19 bebidas en 6 categorías.
- Se agrega `assets/js/app.js` con búsqueda, filtros, orden, carrito
  persistente, modal de detalle y notificaciones.
- Se agrega `assets/css/styles.css` con ajustes de accesibilidad,
  scrollbar y `prefers-reduced-motion`.
- Se actualiza este README con la nueva estructura e historial.

### 2026-12-01 — Documentación del proyecto

- Se reescribe este `README.md` con descripción, estado, estructura,
  instrucciones de trabajo e historial de cambios.

### Commit inicial (`e80f799`)

- Creación del repositorio con el `README.md` inicial:
  > "Este repo contiene una pagina web donde muestro mis antecedentes y experiencia laboral".

---

> **Nota:** este historial se actualiza con cada cambio relevante del proyecto.
> Los detalles línea por línea igual quedan en `git log`.
