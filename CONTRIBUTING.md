# Cómo contribuir a Vox Ecclesiae

¡Gracias por ayudar a construir un archivo abierto, fiel y ordenado para toda la Iglesia!

## Criterios editoriales y doctrinales

Las reglas técnicas (esquema, alineación entre idiomas, `fuente_traduccion` e `imprimatur`) se verifican automáticamente por código. Como colaborador, cuida especialmente lo que requiere criterio humano:

1. **Fidelidad a las fuentes:** Coteja cada texto con libros de la Iglesia (Compendio del Catecismo, *Enchiridion Indulgentiarum*, *Liber Usualis*, *Missale Romanum* anterior a 1962; [Divinum Officium](https://github.com/DivinumOfficium/divinum-officium) reproduce estos últimos) y cítala con precisión en `derechos.fuente`.
2. **Derechos de autor:** Sigue la política de licencias del [README](./README.md#licencias-y-derechos-de-autor). No subas traducciones litúrgicas modernas con copyright ni letras/partituras de editoriales (OCP, GIA, San Pablo, etc.) sin autorización expresa.
3. **Honestidad en `nivel_verificacion`:** Usa las categorías definidas en el [README](./README.md#aprobación-eclesiástica). Todo texto compuesto para el proyecto debe marcarse como `borrador-por-revisar`.

## Flujo de trabajo

1. Activa los hooks locales una vez: `npm run setup:hooks`.
2. Trabaja siempre en la rama `test` o en una rama propia (los commits directos a `main` están bloqueados) y abre un Pull Request hacia `main`.
3. Crea o edita los archivos en `data/oraciones/<id>.json`, `data/canticos/<id>.json` o `data/novenas/<id>.json` incluyendo `"$schema": "../../schema/entry.schema.json"` al inicio.
4. Antes de enviar tu PR, verifica localmente:

```bash
npm run check && npm test
```
