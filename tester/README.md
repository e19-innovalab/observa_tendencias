# Testing

Registro de las pruebas de Predix: qué se probó, cuándo, en qué entorno y con qué resultado.

Todo está en la planilla
**[Predix · Registro de pruebas (QA)](https://docs.google.com/spreadsheets/d/15okUIJ5fjqm5Gr8Uq7FkXOjFAX1q7F-4aAmvxiEA7JQ/edit)**
(si no la podés abrir, pedí acceso).

| Pestaña | Qué tiene |
|---|---|
| Resumen | Casos por estado y abiertos de severidad alta por área. Se recalcula sola |
| Ciclos | Cada ronda de pruebas: fecha, entorno, quién probó, alcance y resultado |
| Casos | Un caso por fila: qué se esperaba, qué pasó, estado, severidad, área, causa, acción, re-test y de dónde salió |
| Revisión de datos | Qué archivos de datos propuestos para el backend se aceptaron y por qué |
| Entornos | Qué frontend, API y base usa cada entorno |
| Referencias | Qué significa cada estado y cada severidad |

## Último resultado

**05/12/2026.** 52 casos en 8 ciclos, del 14/11 al 05/12.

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
| C7 | 30/11–03/12/2026 | Producción (predix-silk) | Noelia | Recorrido de todo el sitio después del deploy | 23 hallazgos |
| C8 | 05/12/2026 | Producción (API) | Paula | Re-test por API de 10 hallazgos de C7 | 6 son limitación de la fuente, 2 con causa encontrada |

## Entornos

| Entorno | Frontend | API | Base |
|---|---|---|---|
| Producción (equipo) | https://predix-silk.vercel.app (`frontend/frontend`) | https://observa-tendencias.onrender.com | Supabase |
| Test (frontend_minimal - testing mode) | https://observa-tendencias.vercel.app | la misma | Supabase |
| Local | http://localhost:3000 | http://localhost:8010 | Postgres 17 en Docker |

La API está en el plan gratuito de Render: se apaga sin uso y la primera consulta tarda cerca de
un minuto (72 s el 05/12). Antes de medir velocidad, abrí `/health` y esperá que responda.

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
- **Playwright:** las pruebas de API y navegación de C1 y C2 (`api.spec.js`, `navegacion.spec.js`)
  están en los PR #37 y #42, que se cerraron sin unir: no están en `main`. Para volver a correrlas
  hay que traerlas en un PR.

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

