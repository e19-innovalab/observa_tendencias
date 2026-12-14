# Manual de usuario de Predix

**Predix · Observatorio Predictivo Laboral y Educativo**  
**Versión:** 1.0 · **Actualizado:** diciembre de 2026

> Esta guía describe la interfaz y los flujos documentados en el repositorio. Algunos módulos pueden variar según el entorno, el rol asignado, la disponibilidad de datos y el estado de despliegue. Los indicadores del menú **Experimentales** están identificados como beta.

## Introducción

Predix integra información laboral, socioeconómica y educativa de Argentina, Chile y Uruguay. Reúne datos de fuentes oficiales y especializadas y los presenta en indicadores, series históricas, comparaciones y proyecciones. La plataforma permite explorar sectores, ocupaciones, habilidades, formación y brechas de género, además de consultar análisis experimentales y el asistente Pixi cuando está habilitado.

## Propósito de la aplicación

La aplicación ayuda a explorar la evolución del empleo, los salarios, la formación y otros fenómenos del mercado laboral regional. Ofrece contexto para análisis y planificación mediante datos con fuentes y metodologías documentadas. No reemplaza el análisis profesional ni debe usarse como única base para decisiones individuales de empleo, educación o inversión.

## Público objetivo

- Personas que consultan información sobre empleo, educación y desarrollo productivo.
- Equipos de investigación, instituciones educativas y organismos públicos.
- Analistas y equipos de InnovaLab que revisan o actualizan datos.
- Administradores que gestionan las cuentas y permisos de la plataforma.

Las opciones disponibles dependen del rol asignado a cada cuenta.

## Requisitos mínimos

- Acceso a Internet.
- Navegador web actualizado con JavaScript habilitado. Chrome fue utilizado en las pruebas documentadas; la interfaz también contempla pantallas de escritorio y móviles.
- Cuenta activa y credenciales proporcionadas por un administrador. La aplicación no habilita el alta pública de cuentas desde la pantalla de ingreso.
- Para cargar datos: permiso de gestión de datos y archivo en formato `.xlsx` o `.csv`, según el perfil de carga seleccionado.

La instalación local requiere herramientas de desarrollo (Python, Node.js y Docker); no son necesarias para acceder a la plataforma publicada.

## Acceso al sistema

1. Abrí [Predix](https://predix-silk.vercel.app/).
2. En la pantalla **Ingresar al observatorio**, escribí tu correo electrónico y contraseña.
3. Seleccioná **Iniciar sesión**. Si las credenciales son válidas, se abrirá el área privada.
4. Para salir, usá el botón **Cerrar sesión** junto al nombre de usuario.

Las cuentas son creadas por el equipo administrador. Si no tenés cuenta, no podés ingresar o necesitás restablecer la contraseña, contactá a quien administra tu institución. No compartas tu contraseña por canales públicos.

## Navegación general

Después de ingresar, la pantalla **Inicio** presenta indicadores destacados, accesos rápidos y las últimas tendencias. El logotipo de Predix vuelve a Inicio. En escritorio, la navegación principal aparece en la parte superior; en móvil, se abre desde el menú de secciones. El buscador permite buscar indicadores, ocupaciones o habilidades. Los filtros y selectores cambian según la vista.

### 1. Explorar indicadores

- **Panorama regional:** explora indicadores y compara series de Argentina, Chile y Uruguay. Elegí el indicador y los filtros disponibles, como país o período; revisá la unidad, la fuente y la fecha de actualización junto al resultado.
- **Sectores:** consulta métricas y ocupaciones asociadas a sectores estratégicos, como Tecnología, Economía del Conocimiento, Salud, Energía y Turismo.
- **Ocupaciones:** explora ocupaciones y su Índice Sintético de Empleabilidad (ISE). Abrí una ocupación para ver su detalle y componentes cuando estén disponibles. El puntaje ISE es relativo dentro de cada país; no es una probabilidad individual de conseguir empleo.
- **Habilidades y formación:** consulta brechas de habilidades, información de graduados y tendencias educativas disponibles.
- **Género:** revisa indicadores de empleo, salarios y graduación por sexo cuando la fuente ofrece esos datos.
- **Metodología y fuentes:** consulta definiciones, criterios y procedencia de la información. Usá esta sección para interpretar correctamente el alcance de cada indicador.

No todos los indicadores cubren todos los países o períodos. Un valor ausente puede reflejar límites de cobertura de la fuente y no necesariamente un error de la plataforma.

### 2. Indicadores experimentales

Abrí **Experimentales (BETA)** en el menú para acceder a los modelos analíticos y fuentes alternativas:

- **Pulso Laboral:** monitoreo observacional de ofertas de LinkedIn; refleja la cobertura de esa fuente, no el universo completo de vacantes.
- **Moctezuma:** explora la brecha tecnológica/social.
- **Ludita:** explora el riesgo de desplazamiento asociado a cambios tecnológicos.
- **Reina Roja:** explora la obsolescencia de habilidades.
- **Sísifo:** explora sobreeducación y subempleo.

Estos modelos están en fase experimental. Interpretá sus resultados como señales exploratorias, no como pronósticos seguros ni recomendaciones. Consultá la fuente, fecha y metodología que presente cada vista. Si faltan o no funcionan los selectores, registrá el problema y comunicalo al soporte; no completes la interpretación con supuestos.

### 3. Tipos de usuario y menú administrador

Los permisos efectivos de la cuenta determinan qué acciones aparecen:

| Perfil | Acceso principal |
|---|---|
| **Consultas** | Consulta de las vistas e indicadores habilitados, sin carga de datos ni gestión de cuentas. |
| **Editor** | Consulta y gestión/carga de datos. |
| **Administrador** | Consulta, gestión de datos y gestión de usuarios. |

Los nombres de rol que ves en pantalla pueden variar según la configuración del entorno; prevalecen los permisos asignados a tu cuenta. El menú **Administración** puede incluir **Carga de datos**, **Gestión de usuarios** y **Fuentes y actualización**. Si una opción no aparece o está en modo lectura, solicitá el permiso correspondiente a un administrador.

### 4. Carga de datos y gestión de usuarios

#### Carga de datos

1. Abrí **Administración → Carga de datos**.
2. Seleccioná el perfil o formato correspondiente. Descargá la plantilla o archivo de ejemplo si está disponible y respetá las columnas obligatorias.
3. Seleccioná el archivo `.xlsx` o `.csv`. Completá la fecha de referencia si corresponde. Si el perfil solicita una fuente declarada, indicá su nombre y URL.
4. Elegí **Validar archivo**. La validación no carga todavía los datos: revisá el resumen, la vista previa, los errores y los avisos.
5. Si el estado es **Validado**, revisá las coincidencias con fuentes oficiales. Si se solicita, marcá la confirmación de carga como fuente separada.
6. Elegí **Cargar datos al observatorio** solo cuando la revisión sea satisfactoria. La aplicación vuelve a validar el archivo y confirma la cantidad de registros cargados.
7. Consultá el **Historial de archivos** para ver origen, formato, fecha, registros, estado y avisos. El historial incluye también los archivos que no superaron la validación.

Una carga con coincidencias no reemplaza los datos oficiales. Si ya existe una carga del mismo formato y fuente, la nueva carga puede reemplazarla; verificá con atención antes de confirmar. Un archivo rechazado no se incorpora: corregilo siguiendo los errores informados y volvé a subirlo.

#### Gestión de usuarios

En **Administración → Gestión de usuarios**, los administradores pueden buscar cuentas y filtrar por rol, sector o estado; crear cuentas; editar nombre, rol, sector, países y, cuando corresponda, contraseña; y suspender o reactivar usuarios. La cuenta propia no ofrece la acción de suspensión.

Al crear una cuenta, asigná únicamente los países y permisos que la persona necesita. Compartí la contraseña inicial por un canal seguro y recomendá cambiarla. Si no tenés permisos para gestionar usuarios, contactá al administrador.

### 5. Pixi, el ayudante IA

Pixi es un asistente conversacional integrado que puede ayudar a localizar información y responder preguntas sobre los datos del observatorio. Cuando está habilitada, abrila con el botón **Pixi** del encabezado o el acceso flotante; su disponibilidad depende de que el servicio esté activado y responda.

- Formulá preguntas concretas e indicá el país, período, sector u ocupación de interés.
- Revisá las cifras, unidades, contexto y enlaces a las vistas que Pixi presente.
- Contrastá los resultados con el indicador, su fuente y metodología antes de citarlos.
- No compartas datos personales, contraseñas ni información confidencial.

Pixi no sustituye la consulta directa de las fuentes ni el criterio profesional. Si no aparece, puede estar deshabilitada o el servicio puede no responder temporalmente; seguí usando la navegación normal y reportá el problema si persiste.

## Mensajes y alertas frecuentes

| Mensaje o situación | Qué significa / qué hacer |
|---|---|
| **Sin datos / datos insuficientes** | La fuente puede no cubrir ese país, período o categoría. Comprobá los filtros, la fuente y la fecha antes de concluir que hay un error. |
| **Fuente desactualizada** | El dato puede corresponder a una publicación anterior. Tené en cuenta su fecha y consultá la sección de fuentes y actualización. |
| **Error al cargar los datos** | Puede ser una indisponibilidad temporal del servicio. Esperá un momento y volvé a intentar; si continúa, contactá soporte con el nombre de la vista y la hora aproximada. |
| **Archivo rechazado / errores de validación** | Revisá las filas, columnas y formato indicados en el reporte. Corregí el archivo y validalo de nuevo; no se carga hasta una confirmación válida. |
| **Coincidencias con fuentes oficiales** | La carga detectó datos coincidentes. Revisá el aviso y confirma solo si entendés que se incorporarán como fuente separada. |
| **Acceso denegado / acción no disponible** | Tu cuenta no tiene el permiso necesario o puede estar suspendida. Solicitá ayuda a quien administra tu cuenta. |
| **Pixi no disponible** | El asistente puede estar deshabilitado o el backend no responder. Reintentá más tarde; consultá el observatorio directamente mientras tanto. |
| **Indicador experimental (BETA)** | El método o la experiencia aún puede cambiar. Consultá metodología y fuente, y reportá resultados confusos o controles que no funcionen. |

El encabezado puede mostrar un contador de alertas sin leer. Abrí **Alertas** para revisar novedades y su detalle. Las alertas son avisos para orientar la exploración, no confirmaciones independientes de una causa.

## Solución de problemas frecuentes

- **No puedo iniciar sesión:** verificá el correo y la contraseña, comprobá que la cuenta esté activa y pedí al administrador que confirme tus credenciales. La pantalla no ofrece registro público ni recuperación automática de contraseña.
- **La vista tarda en cargar:** verificá tu conexión y esperá unos segundos antes de reintentar. En el entorno de producción documentado, la API puede tardar cerca de un minuto en responder tras un período sin actividad (inicio en frío).
- **No encuentro un dato:** revisá país, período, unidad y filtros; luego consultá cobertura, fuente y fecha. No compares países como si fueran equivalentes si la metodología o cobertura difiere.
- **Una página muestra un error:** anotá la sección, los filtros usados, el mensaje exacto y la hora. Recargá una vez y volvé a probar; si el error se repite, envía esos detalles a soporte.
- **No puedo cargar un archivo:** confirma que tengas permiso, que el perfil seleccionado corresponda al archivo, que la extensión sea `.xlsx` o `.csv` y que estén las columnas requeridas. Usa la plantilla de ese perfil cuando esté disponible.
- **No puedo confirmar una carga:** revisá si el archivo quedó en estado validado, si hay errores pendientes y si marcaste la confirmación requerida para coincidencias con fuentes oficiales.
- **No veo Administración o una opción está bloqueada:** pedí al administrador que revise tu rol y permisos. La sección de datos permite consulta en modo lectura a perfiles sin permiso de carga.
- **Pixi no aparece o falla:** probá más tarde y usa el menú normal. Si continúa, informa a soporte el momento y la pregunta general (sin datos sensibles).

## Buenas prácticas de uso

- Comprobá siempre país, período, unidad, fuente y fecha de actualización antes de interpretar o citar un valor.
- Distingue valores observados, calculados y proyectados. Una proyección incluye incertidumbre y no garantiza un resultado futuro.
- Considerá límites de cobertura, metodologías distintas y datos faltantes; no los presentes como cero ni como ausencia del fenómeno.
- Interpreta el ISE dentro del país indicado. No es una comparación directa de personas ni una probabilidad individual.
- Trata los indicadores experimentales y las respuestas de Pixi como apoyo exploratorio, y contrástalos con la metodología y los datos originales.
- Antes de cargar datos, valida cuidadosamente el perfil, la fuente, la fecha y el reporte. Evitá archivos duplicados o con datos personales no autorizados.
- Protegé tus credenciales y compartí únicamente información que estés autorizado a divulgar.
- Al reportar una incidencia, incluye la sección, entorno, pasos para reproducirla, filtros utilizados y el mensaje visible; omite contraseñas y datos personales.

## Glosario

| Término | Definición |
|---|---|
| **API** | Servicio que entrega datos a la interfaz de Predix. |
| **BETA / experimental** | Módulo en evaluación; resultados y funciones pueden cambiar. |
| **Fuente** | Organismo, conjunto de datos o servicio del que procede la información. |
| **ISE** | Índice Sintético de Empleabilidad: puntaje comparativo de ocupaciones calculado con varios componentes; su lectura es relativa dentro de cada país. |
| **Observado** | Dato recogido o publicado para un período ya ocurrido. |
| **Proyección** | Estimación de períodos futuros basada en datos y un modelo, con incertidumbre. |
| **Validación** | Revisión de formato, columnas y consistencia del archivo antes de cargarlo. |
| **Carga** | Incorporación confirmada de datos validados al observatorio. |
| **Cobertura** | Países, períodos, sectores o poblaciones que incluye una fuente o indicador. |
| **Brecha de habilidades** | Diferencia estimada entre habilidades requeridas y disponibles, según la metodología y los datos publicados. |

## Soporte

Para problemas de ingreso, permisos o contraseña, contactá al administrador de tu institución o de Predix. Para errores de datos, vistas o carga, reportá el nombre de la sección, el entorno utilizado, los pasos para reproducir el problema y el mensaje exacto al equipo de soporte de InnovaLab. No envíes contraseñas, tokens ni archivos con información sensible.

La documentación técnica y las notas de despliegue están en el [README del repositorio](README.md) y en sus carpetas `frontend/`, `backend/docs/` y `tester/`.