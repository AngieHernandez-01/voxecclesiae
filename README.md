# Vox Ecclesiae

**Base de datos abierta, estructurada y trilingüe (Latín, Español e Inglés) de oraciones, cánticos tradicionales y novenas fijas de la Iglesia Católica.**

---

## Misión

**Vox Ecclesiae** (*"Voz de la Iglesia"*) es una iniciativa laica católica, **sin fines de lucro** y de código abierto, creada con el deseo de reunir en un solo lugar ordenado las oraciones, cánticos tradicionales y novenas de la Iglesia Católica, facilitando la oración, el aprendizaje y el desarrollo de herramientas digitales fieles al Magisterio.

> Este proyecto no busca fines comerciales. Si eres sacerdote, religioso o fiel laico y detectas algún error en un texto, traducción o fuente, cualquier corrección es siempre bienvenida.

---

## Características principales

* **Trilingüe desde el origen:** Cada registro incluye **Latín (`la`)**, **Español de Latinoamérica (`es-419`)** e **Inglés (`en`)**, con soporte en el esquema para variantes regionales oficiales (como `es-ES`, `en-GB`, etc.).
* **Alineación paralela:** Los párrafos y estrofas están alineados entre idiomas para permitir lectores y comparadores en paralelo (1, 2 o 3 columnas).
* **Verificación, derechos y fuentes transparentes:** Cada entrada declara explícitamente su `nivel_verificacion` (`oficial-liturgico`, `aprobado-imprimatur`, `traduccion-tradicional`, `borrador-por-revisar`), su fuente oficial, su licencia (priorizando dominio público y licencias abiertas) y, en cada traducción, su origen (`fuente_traduccion`).
* **Buscador y Comparador Web (PWA):** Biblioteca de solo lectura con búsqueda tolerante a tildes, filtros desplegables (tema, verificación, tiempo litúrgico, orden), favoritos locales, progreso guardado en novenas, modo claro/oscuro, vista limpia para imprimir/PDF y funcionamiento sin conexión.
* **100 % portable y sin amarre (*zero lock-in*):** Los datos viven en archivos JSON validados mediante JSON Schema. Con un solo comando se genera la web estática, una **API estática REST (`/api/v1/`)** y una base de datos **SQLite (`vox-ecclesiae.db`)**.
* **Cero dependencias externas en el núcleo:** Solo requiere Node.js 22+.

---

## Estructura del proyecto

```text
vox-ecclesiae/
├── data/
│   ├── oraciones/          # Oraciones canónicas (JSON)
│   ├── canticos/           # Himnos y cantos de dominio público (JSON)
│   └── novenas/            # Novenas fijas de 9 días (JSON)
├── schema/
│   └── entry.schema.json   # JSON Schema oficial (Draft 2020-12)
├── scripts/
│   ├── types.ts            # Tipos TypeScript
│   ├── validator.ts        # Validador de esquema y alineación trilingüe
│   ├── validate.ts         # CLI: npm run validate
│   └── build.ts            # CLI: npm run build (API estática + SQLite)
└── dist/                   # Salida generada automáticamente
    ├── api/v1/
    │   ├── catalogo.json
    │   ├── all.json
    │   ├── oraciones.json
    │   ├── canticos.json
    │   ├── novenas.json
    │   └── <tipo>/<id>.json
    └── vox-ecclesiae.db
```

---

## Uso rápido

Requiere **Node.js 22+**:

```bash
# Validar todos los archivos JSON y su alineación entre idiomas
npm run validate

# Generar la API estática (dist/api/v1/), SQLite (dist/vox-ecclesiae.db) y la web (dist/index.html)
npm run build

# Ejecutar validación + compilación
npm run check

# Abrir la web localmente en http://localhost:4321
npm run preview
```

---

## Licencias y derechos de autor

* **Código, esquemas y scripts:** Licencia [MIT](./LICENSE).
* **Textos y contenidos:** Cada archivo en `data/` indica individualmente su campo `derechos.licencia` y `derechos.fuente`. La colección base prioriza textos tradicionales en **dominio público** y referencias a recursos abiertos (como GregoBase / CC0 para partituras gregorianas). No se incluyen letras ni partituras de cantos modernos con derechos reservados sin autorización expresa.
