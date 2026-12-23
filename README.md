# Vox Ecclesiae

**Base de datos abierta, estructurada y trilingüe (Latín, Español e Inglés) de oraciones, cánticos tradicionales y novenas fijas de la Iglesia Católica.**

---

## Misión

**Vox Ecclesiae** (*"Voz de la Iglesia"*) es una iniciativa laica católica, **sin fines de lucro** y de código abierto, creada para reunir en un solo lugar ordenado las oraciones, cánticos tradicionales y novenas de la Iglesia Católica, facilitando la oración, el aprendizaje y el desarrollo de herramientas digitales fieles al Magisterio.

> Este proyecto no busca fines comerciales. Si eres sacerdote, religioso o fiel laico y detectas algún error en un texto, traducción o fuente, cualquier corrección es siempre bienvenida.

---

## Arquitectura y principios

* **Fuente única de verdad (`data/`):** Todos los textos viven en archivos JSON trilingües (`la`, `es-419`, `en`, con soporte para variantes regionales BCP 47) validados mediante JSON Schema.
* **100 % portable (*zero lock-in*) y cero dependencias externas:** Con Node.js 22+ se generan automáticamente la web estática PWA, la **API REST estática (`/api/v1/`)** y una base **SQLite (`vox-ecclesiae.db`)**.
* **Reglas automatizadas:** La alineación entre idiomas, `fuente_traduccion`, `imprimatur`, límites de arquitectura y contratos de compilación se verifican con `scripts/validator.ts`, `tests/` (`node:test`), `.githooks/` y CI.

```text
vox-ecclesiae/
├── data/                   # Oraciones, cánticos y novenas (JSON)
├── schema/                 # JSON Schema oficial (Draft 2020-12)
├── scripts/                # Validador puro, loader, build (API + SQLite + web) y preview
├── tests/                  # Tests unitarios, guardia de arquitectura y contrato de build
├── web/                    # Buscador y comparador trilingüe (PWA de solo lectura)
├── .githooks/              # Hooks versionados (pre-commit y pre-push)
└── dist/                   # Salida generada (web + api/v1/ + vox-ecclesiae.db)
```

---

## Uso rápido

Requiere **Node.js 22+**:

```bash
# Activar Git hooks locales del proyecto (una sola vez tras clonar)
npm run setup:hooks

# Validar sintaxis JS, datos, alineación y generar dist/ (API + SQLite + web)
npm run check

# Ejecutar suite de tests (validador, arquitectura y contrato de build)
npm test

# Abrir la web localmente en http://localhost:4321
npm run preview
```

---

## Licencias y derechos de autor

* **Código, esquemas y scripts:** Licencia [MIT](./LICENSE).
* **Contenidos (`data/`):** Cada archivo declara `derechos.licencia`, `derechos.fuente` y `fuente_traduccion` por idioma no latino. Solo se publican textos libres:
  * **Dominio público:** textos latinos tradicionales (oraciones comunes, himnos, colectas del Misal Romano anterior a 1962) y traducciones antiguas libres (p. ej. Edward Caswall, Gerard Manley Hopkins, Catecismo de Baltimore).
  * **CC0:** textos y traducciones elaborados para el proyecto.
* **No se incluyen** traducciones litúrgicas modernas con derechos (Misal de ICEL en inglés, misales actuales de conferencias episcopales) ni letras o partituras de cantos modernos sin autorización expresa. Para obras modernas útiles en repertorio parroquial existe `modo_contenido: "referencia"`, que guarda únicamente ficha bibliográfica, uso litúrgico y enlace oficial sin reproducir texto protegido. Las partituras enlazadas remiten a recursos abiertos como GregoBase.

## Aprobación eclesiástica

Que un texto sea libre de derechos no implica aprobación eclesiástica; el campo `nivel_verificacion` distingue ambos planos:

* `oficial-liturgico`: texto de libros oficiales de la Iglesia (Misal, Liturgia de las Horas, Compendio del Catecismo, *Enchiridion Indulgentiarum*).
* `traduccion-tradicional`: texto oficial en latín con traducciones tradicionales libres de derechos.
* `aprobado-imprimatur`: texto publicado con *imprimatur* (exige citarlo en `derechos.imprimatur`).
* `borrador-por-revisar`: texto devocional aún sin aprobación eclesiástica (cf. c. 826 §3 del Código de Derecho Canónico).
