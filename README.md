# ✠ Vox Ecclesiae

**Base de datos abierta, estructurada y trilingüe (Latín, Español e Inglés) de oraciones, cánticos tradicionales y novenas de la Iglesia Católica.**

![Licencia: MIT](https://img.shields.io/badge/licencia_c%C3%B3digo-MIT-6b1d2f)
![Datos: Dominio Público / CC0](https://img.shields.io/badge/textos-Dominio_P%C3%BAblico_%2F_CC0-9a6f2a)
![Idiomas: LA · ES · EN](https://img.shields.io/badge/idiomas-Lat%C3%ADn_%C2%B7_Espa%C3%B1ol_%C2%B7_English-2c4c7c)
![Node.js 22+](https://img.shields.io/badge/Node.js-22%2B_(0_dependencias)-1f7a4c)

* **Web y comparador en vivo (GitHub Pages):** https://angiehernandez-01.github.io/voxecclesiae/
* **Repositorio:** https://github.com/AngieHernandez-01/voxecclesiae

---

## Misión y aviso importante

**Vox Ecclesiae** (*«Voz de la Iglesia»*) es una **iniciativa personal de una fiel laica católica**, **sin fines de lucro ni uso comercial** y de código abierto, nacida de la necesidad de reunir en un solo lugar ordenado oraciones, cánticos tradicionales y novenas para uso propio, oración y aprendizaje.

> **Aviso de transparencia:** Este proyecto **no es una publicación oficial ni cuenta con validación institucional de la Iglesia Católica**. Se realiza con profundo respeto al Magisterio y a los derechos de autor. Si eres sacerdote, religioso o fiel laico y detectas algún error en un texto, traducción o fuente, abre un *Issue* o un *Pull Request*: cualquier corrección es siempre bienvenida.

---

## Qué incluye este proyecto

Vox Ecclesiae separa limpiamente los **datos** de las **aplicaciones** para garantizar portabilidad total (*zero lock-in*):

1. **Base de datos canónica (`data/`):** Archivos JSON estructurados y validados mediante [JSON Schema](./schema/entry.schema.json), con textos alineados párrafo por párrafo en **Latín (`la`)**, **Español de Latinoamérica (`es-419`)** e **Inglés (`en`)** (con soporte para variantes regionales BCP 47).
2. **API REST estática y SQLite (`dist/`):** Generados automáticamente con un solo comando:
   * `/api/v1/catalogo.json` — Índice ligero con títulos, categorías, verificación y extractos.
   * `/api/v1/search-index.json` — Índice normalizado de búsqueda de texto completo en los 3 idiomas.
   * `/api/v1/oraciones.json`, `/api/v1/canticos.json`, `/api/v1/novenas.json` y `/api/v1/<tipo>/<id>.json`.
   * `/api/v1/all.json` y `vox-ecclesiae.db` (base relacional **SQLite** lista para apps móviles u offline).
3. **Buscador y Comparador Web (`web/`):** Biblioteca de solo lectura (PWA instalable con funcionamiento sin conexión), búsqueda de texto completo tolerante a tildes, comparador de 1, 2 o 3 columnas, favoritos locales, seguimiento de novenas de 9 días, modo claro/oscuro y vista limpia para imprimir/PDF.

---

## Estructura del repositorio

```text
vox-ecclesiae/
├── data/                   # Fuente de verdad: oraciones, cánticos y novenas (JSON)
├── schema/                 # JSON Schema oficial (Draft 2020-12)
├── scripts/                # Validador puro, loader, build (API + SQLite + web) y preview
├── tests/                  # Suite nativa (node:test): validador, arquitectura y contrato
├── web/                    # Buscador y comparador trilingüe (ES Modules + PWA)
├── .githooks/              # Hooks versionados (pre-commit y pre-push)
└── .github/workflows/      # CI en PRs hacia main y despliegue a GitHub Pages
```

---

## Uso local (desarrollo)

Requiere **Node.js 22+** (no necesita `npm install`, el núcleo tiene **0 dependencias externas**):

```bash
# 1. Activar los Git hooks del repositorio (una sola vez tras clonar)
npm run setup:hooks

# 2. Validar sintaxis JS, datos, alineación y generar dist/ (API + SQLite + web)
npm run check

# 3. Ejecutar la suite de tests (validador, arquitectura, anti-secretos y contrato)
npm test

# 4. Abrir la web localmente en http://localhost:4321
npm run preview
```

---

## Licencias y derechos de autor

* **Código, esquemas, scripts y web:** Licencia [MIT](./LICENSE).
* **Contenidos en `data/`:** La licencia MIT aplica al código fuente del proyecto; **cada archivo de `data/` declara individualmente su propia licencia y fuente** en `derechos`, y cada traducción no latina declara su origen en `fuente_traduccion`:
  * **Dominio público:** textos latinos tradicionales (oraciones comunes, himnos clásicos, colectas del Misal Romano anterior a 1962) y traducciones antiguas libres (p. ej. Edward Caswall, Gerard Manley Hopkins, Catecismo de Baltimore).
  * **CC0:** textos y traducciones elaborados para el proyecto.
  * **Fichas de referencia (`modo_contenido: "referencia"`):** para obras modernas protegidas por derechos de autor útiles en repertorio parroquial, se almacena únicamente la ficha bibliográfica (autor, año, editorial, uso litúrgico y enlace oficial), **sin reproducir letra ni partitura**.
* **No se incluyen** traducciones litúrgicas modernas con copyright (Misal de ICEL en inglés, misales actuales de conferencias episcopales) ni letras o partituras de editoriales modernas sin autorización expresa. Las partituras enlazadas remiten a recursos abiertos como GregoBase.

---

## Niveles de aprobación eclesiástica

Que un texto sea libre de derechos no implica aprobación eclesiástica; el campo `derechos.nivel_verificacion` distingue ambos planos de forma transparente:

| Nivel | Significado |
| :--- | :--- |
| `oficial-liturgico` | Texto de libros oficiales de la Iglesia (Misal, Liturgia de las Horas, Compendio del Catecismo, *Enchiridion Indulgentiarum*). |
| `traduccion-tradicional` | Texto oficial en latín acompañado de traducciones católicas tradicionales libres de derechos. |
| `aprobado-imprimatur` | Texto publicado con *imprimatur* (citado obligatoriamente en `derechos.imprimatur`). |
| `borrador-por-revisar` | Texto devocional sin aprobación eclesiástica formal todavía (cf. c. 826 §3 del Código de Derecho Canónico). |

---

## Cómo contribuir

Consulta [CONTRIBUTING.md](./CONTRIBUTING.md) para conocer los criterios doctrinales, fuentes recomendadas y el flujo de trabajo por *Pull Request*.
