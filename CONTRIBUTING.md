# Cómo contribuir a Vox Ecclesiae

¡Gracias por ayudar a construir un archivo abierto, fiel y ordenado para toda la Iglesia!

## Reglas para agregar o corregir contenido

1. **Fidelidad a las fuentes oficiales:** Coteja siempre el texto con fuentes de la Iglesia (Compendio del Catecismo, *Enchiridion Indulgentiarum*, *Liber Usualis*, *Missale Romanum* anterior a 1962; [Divinum Officium](https://github.com/DivinumOfficium/divinum-officium) reproduce estos últimos) y cítala en `derechos.fuente`.
2. **Respeto estricto a los derechos de autor:**
   * Aceptamos textos en **dominio público**, **CC0**, **CC-BY / CC-BY-SA** (con atribución) o textos cuya autorización esté documentada.
   * **No** subas letras ni partituras de cantos litúrgicos modernos con copyright (OCP, GIA, San Pablo, etc.) sin permiso expreso del titular.
   * **No** uses traducciones litúrgicas modernas con derechos (Misal Romano de ICEL en inglés, misales actuales de las conferencias episcopales). Prefiere el texto latino antiguo (anterior a 1962), traducciones antiguas ya en dominio público (p. ej. Caswall, Catecismo de Baltimore) o una traducción propia del latín publicada como CC0.
   * Cada traducción (todo idioma salvo `la`) debe indicar su origen en `fuente_traduccion`, por ejemplo: `"Traducción inglesa tradicional (dominio público)"` o `"Traducción literal del latín hecha para Vox Ecclesiae (CC0)"`. El validador rechaza las entradas que no lo hagan.
3. **Alineación trilingüe:** Toda entrada debe incluir al menos `la`, `es-419` y `en`, con el mismo número de párrafos/estrofas en cada idioma.
4. **Nivel de verificación honesto:** usa `oficial-liturgico` solo para textos de libros oficiales y `aprobado-imprimatur` solo si puedes citar el *imprimatur* en `derechos.imprimatur`. Todo texto compuesto para el proyecto va como `borrador-por-revisar`.
5. **Validación antes de enviar:** Ejecuta `npm run check` y asegúrate de que pase sin errores.

## Cómo agregar una nueva oración, cántico o novena

1. Crea un archivo JSON en `data/oraciones/<id>.json`, `data/canticos/<id>.json` o `data/novenas/<id>.json` (el `id` debe estar en `kebab-case` y coincidir con el nombre del archivo). Las novenas usan `oracion_inicial`, `dias` (exactamente 9) y `oracion_final` en lugar de `texto`.
2. Incluye `"$schema": "../../schema/entry.schema.json"` al inicio para tener autocompletado y validación en tu editor.
3. Indica `fuente_traduccion` en cada idioma distinto del latín.
4. Ejecuta `npm run check` para verificar el formato y regenerar la API, la base SQLite y la web.
