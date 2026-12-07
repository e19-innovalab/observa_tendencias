# Testing

Registro de las pruebas de Predix: qué se probó, cuándo, en qué entorno y con qué resultado.

Todo está en la planilla
**[Predix · Registro de pruebas (QA)](https://docs.google.com/spreadsheets/d/15okUIJ5fjqm5Gr8Uq7FkXOjFAX1q7F-4aAmvxiEA7JQ/edit)**.

| Pestaña | Qué tiene |
|---|---|
| Resumen | Casos por estado y abiertos de severidad alta por área. Se recalcula sola |
| Ciclos | Cada ronda de pruebas: fecha, entorno, quién probó, alcance y resultado |
| Casos | Un caso por fila: qué se esperaba, qué pasó, estado, severidad, área, causa, acción, re-test y de dónde salió |
| Revisión de datos | Qué archivos de datos propuestos para el backend se aceptaron y por qué |
| Entornos | Qué frontend, API y base usa cada entorno |
| Referencias | Qué significa cada estado y cada severidad |

## Contexto técnico y modalidad de prueba

* **Modalidad:** Combinación de **pruebas manuales** (exploratorias, funcionales y de revisión de datos) y **pruebas automáticas** (`pytest`, `tsc`/`eslint`, `Playwright` y auditoría `Lighthouse`).
* **Dispositivos evaluados:** Computadora de escritorio / notebook y dispositivo móvil (además de vista responsive en Chrome DevTools).
* **Sistemas operativos:** Windows 11 (escritorio/notebook) y Android (móvil).
* **Navegadores y versiones:** Google Chrome (`v158.0.8127.108` en pruebas manuales y auditoría Lighthouse) y Chromium (pruebas automatizadas con Playwright).
* **Resolución de pantalla:** Escritorio/notebook y vista móvil responsive (`412×968`, emulación Galaxy Z Fold 5 en Chrome DevTools).

## Último resultado

**07/12/2026.** 52 casos en 8 ciclos (del 14/11 al 05/12), más corridas E2E en producción (26–27/11) y auditoría Lighthouse (07/12).

| Estado | Casos |
|---|---|
| Pasó o comportamiento esperado | 19 |
| Falló (corridas automáticas de noviembre, ya resueltas o anotadas) | 3 |
| Abierto | 20 |
| Corregido en local, falta subirlo | 3 |
| Limitación de datos (la fuente no tiene más) | 6 |
| Pendiente de re-test | 1 |

Abiertos de severidad alta:

- **QA-033 · Panorama, Titulados totales por país sin datos.** La API tiene los datos; la página
  busca el país comparando `"argentina"` con `"ARG"` y nunca encuentra la fila
  (`frontend/frontend/src/app/(app)/panorama-regional/page.tsx`). Es de front.
- **QA-022 · Personas ocupadas sin unidad.** Uruguay muestra «1.765,22»: son miles (1,77 millones).
  Corregido en `frontend_minimal` en local; falta en el frontend del equipo.
- **QA-041 · Ocupaciones, «Ver detalle» a veces no entra.** Falta un caso que lo reproduzca siempre.
- **QA-051 · Reina Roja.** No dice de dónde salen los valores y el selector de país y carrera no funciona.

## Ciclos

| Ciclo | Fecha | Entorno | Probó | Alcance | Resultado |
|---|---|---|---|---|---|
| C1 | 14/11/2026 | Local | Cheri | Playwright: API y navegación | 9 de 12 (PR #37) |
| C2 | 19/11/2026 | Local | Cheri | Playwright tras correcciones de sesión, menú y Género | 23 de 23 (PR #42) |
| C3 | 23/11/2026 | Revisión de archivos | Paula | Archivos de datos propuestos para el backend | 2 aceptados, 6 rechazados, 1 en espera, 1 bloqueado |
| C4 | 23/11/2026 | Local | Paula | Ingreso con Google, límite de Pixi, sección Acceso | 3 de 3 |
| C5 | 26/11/2026 | Producción (predix-silk) | Paula | Panorama y buscador | 4 hallazgos abiertos |
| C6 | 26/11/2026 | Local | Paula | Corrección de unidades, variación y Exposición a IA; pytest, tsc y eslint | 5 de 5 (282 tests de backend) |
| C6b | 26–27/11/2026 | Producción (predix-silk) | Cheri | Playwright E2E y API contra deploy en Vercel + Render (rama `testing/pruebas`) | 23 de 23 en ambas corridas |
| C7 | 30/11–03/12/2026 | Producción (predix-silk) | Noelia | Recorrido de todo el sitio después del deploy (PC/notebook y móvil) | 23 hallazgos |
| C8 | 05/12/2026 | Producción (API) | Paula | Re-test por API de 10 hallazgos de C7 | 6 son limitación de la fuente, 2 con causa encontrada |
| C9 | 07/12/2026 | Producción (predix-silk) | Noelia | Auditoría Lighthouse en zona pública (`/`) y privada (`/habilidades`), escritorio y móvil | Público: 94–96 / 96 / 100 / 100 · Privado: 100–87 / 91 / 100 / 100 |

## Accesibilidad y Performance (Lighthouse)

Auditorías realizadas el **07/12/2026** sobre producción (`https://predix-silk.vercel.app/`), evaluando tanto la **zona pública** (`/`) como la **zona privada autenticada** (`/habilidades`):

| Vista y dispositivo | Performance | Accesibilidad | Buenas Prácticas | SEO | FCP | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|---|
| **Landing (`/`) — Escritorio** | **94 / 100** | **96 / 100** | **100 / 100** | **100 / 100** | 0.6 s | 0.8 s | 140 ms | 0 |
| **Landing (`/`) — Móvil** | **96 / 100** | **96 / 100** | **100 / 100** | **100 / 100** | 1.1 s | 1.1 s | 230 ms | 0 |
| **Habilidades (`/habilidades`) — Escritorio** | **100 / 100** | **91 / 100** | **100 / 100** | **100 / 100** | 0.3 s | 0.7 s | 0 ms | 0 |
| **Habilidades (`/habilidades`) — Móvil (`412×968`)** | **87 / 100** | **91 / 100** | **100 / 100** | **100 / 100** | 1.1 s | 2.9 s | 340 ms | 0 |

**Comentario:** Buenas Prácticas y SEO obtienen `100/100` en todas las vistas, Accesibilidad se mantiene en rango verde (`91–96/100`, con detalles menores de contraste en textos secundarios) y la estabilidad visual es perfecta (`CLS = 0`). En Performance, la vista autenticada `/habilidades` alcanza `100/100` en escritorio y `87/100` en móvil debido a la carga de componentes interactivos y datos en la emulación móvil (`Galaxy Z Fold 5`, `412×968`).

| Landing (`/`) — Escritorio | Landing (`/`) — Móvil |
| :---: | :---: |
| ![Lighthouse Escritorio](evidencias/lighthouse-desktop.png) | ![Lighthouse Móvil](evidencias/lighthouse-mobile.png) |

| Zona privada (`/habilidades`) — Escritorio | Zona privada (`/habilidades`) — Móvil (`412×968`) |
| :---: | :---: |
| ![Lighthouse Habilidades Escritorio](evidencias/lighthouse-habilidades-desktop.jpg) | ![Lighthouse Habilidades Móvil](evidencias/lighthouse-habilidades-mobile.jpg) |

## Entornos

| Entorno | Frontend | API | Base |
|---|---|---|---|
| Producción (equipo) | https://predix-silk.vercel.app (`frontend/frontend`) | https://observa-tendencias.onrender.com | Supabase |
| Test (frontend_minimal - testing mode) | https://observa-tendencias.vercel.app | la misma | Supabase |
| Local | http://localhost:3000 | http://localhost:8010 | Postgres 17 en Docker |

La API está en el plan gratuito de Render: se apaga sin uso y la primera consulta tarda cerca de
un minuto (72 s el 05/12). Antes de medir velocidad, abrí `/health` y esperá que responda.

## Documentos de respaldo y evidencias

Además de la planilla consolidada, los hallazgos detallados (incluyendo capturas comentadas) provienen de los documentos colaborativos de prueba:

* **Actualizaciones deploy (C7 — Noelia, 30/11–03/12):** [Ver documento](https://docs.google.com/document/d/1w7EHLrJkqZLXxl2QI5poW33uQMnUWePBJS8beALF6sI/edit?tab=t.0)
* **Front hallazgos con capturas (C5 — Paula, 26/11):** [Ver documento](https://docs.google.com/document/d/1BtHMj65bx5hfIJYqjyP6HkAT6hxuWGCY6Y-ZJf03bag/edit?tab=t.0)
* **Revisión de actualización de Backend (C3 — 16/11 y 23/11):** [Ver documento](https://docs.google.com/document/d/1yE2OKRhouB8W6FkWEWiFSsbU3rBDuwC6hM7B-qb_3Qg/edit?tab=t.0)
* **Capturas de Lighthouse:** guardadas en `tester/evidencias/` (`lighthouse-desktop.png`, `lighthouse-mobile.png`, `lighthouse-habilidades-desktop.jpg` y `lighthouse-habilidades-mobile.jpg`).

## Cómo registrar una prueba

1. Una fila por caso en la pestaña Casos, con el siguiente ID libre (`QA-053`…). Los IDs no se reusan.
2. **Ciclo:** cada ronda tiene uno (`C9`…), con fecha, entorno y quién probó en la pestaña Ciclos.
3. **Resultado obtenido:** lo que se vio, con el valor exacto si es un dato («1.765,22», «0 %»).
4. **Estado:**

   | Estado | Cuándo |
   |---|---|
   | Pasó | Se probó y funciona |
   | Falló | Una prueba automática no pasó |
   | Abierto | Hallazgo sin corregir |
   | Corregido (local) | Corregido y re-testeado en local; falta subirlo y desplegarlo |
   | Limitación de datos | La pantalla muestra bien lo que hay: la fuente oficial no tiene más |
   | Pendiente re-test | Todavía no se volvió a probar |
   | Comportamiento esperado | Funciona como está diseñado |

5. **Severidad:** alta si muestra un dato equivocado o vacío o algo no funciona; media si confunde
   pero se puede usar; baja si es un detalle visual.
6. **Área:** Front, Back, Datos o Infra. Si al investigar cambia (como QA-033, que se reportó como
   back y era de front), se corrige y se explica en *Causa*.
7. **Re-test:** fecha y resultado de cada vez que se vuelve a probar. Un caso se cierra solo con un
   re-test que pasa en el entorno donde se encontró.

Antes de reportar «no hay datos», mirá si la API los tiene: abrí la misma consulta en
`https://observa-tendencias.onrender.com/docs`. Si la API los tiene, es de front; si no, revisá si
la fuente cubre ese país (EPH, EMAE y SIPA son solo de Argentina).

## Pruebas automáticas

- **Backend:** `pytest` en la carpeta del backend (282 tests al 26/11, base SQLite en memoria). Si
  tu `.env` tiene `GOOGLE_CLIENT_ID`, corré `GOOGLE_CLIENT_ID= pytest`.
- **Frontend:** `npx tsc --noEmit` y `npm run lint` en la carpeta del frontend.
- **Playwright:** las pruebas de API y navegación de C1, C2 y las corridas contra producción del
  26–27/11 (`api.spec.js`, `navegacion.spec.js`) están en la rama
  [`testing/pruebas`](https://github.com/e19-innovalab/observa_tendencias/tree/testing/pruebas/tester)
  (PR #37 y #42 cerrados sin unir a `main`). Para volver a correrlas desde `main` hay que traerlas
  en un PR.

## Pruebas manuales

Cada prueba dice qué hacer y qué tiene que pasar.

**Generales**
- Abrir el sitio con la API despierta. Carga en pocos segundos.
- Entrar a cada sección del menú. Ninguna queda en blanco ni da error.
- Achicar la ventana a tamaño celular. El menú, el header y Pixi se acomodan, sin scroll horizontal.

**Panorama**
- Elegir un indicador. Se ven los tres países, salvo los que son solo de Argentina, que lo avisan.
- Cada valor tiene unidad (%, USD, USD PPA, miles de personas).
- Cambiar el rango de años. El gráfico se actualiza.
- Cada gráfico dice la fuente y la fecha de actualización.

**Sectores y ocupaciones**
- Elegir un sector. Se ven sus ocupaciones ordenadas por ISE.
- Abrir la ficha de varias ocupaciones seguidas. Todas abren a la primera.

**Habilidades**
- Cambiar entre grupo de habilidades y habilidad detallada. Cambia la vista.
- Elegir un sector. Se actualiza la brecha sin trabarse.

**Género**
- Las tres secciones cargan y avisan cuando un país no tiene el dato.

**Experimentales**
- Abrir Moctezuma, Ludita, Reina Roja y Sísifo. Cada uno carga, dice de dónde salen sus valores y
  sus selectores funcionan.

**Cuentas y Pixi**
- Entrar con Google con una cuenta nueva. Ve Inicio y Panorama, sin Pixi.
- Con acceso completo, preguntarle a Pixi «¿cuánto cobra un remisero?». Responde con datos y lleva a
  la ficha de conductores.

