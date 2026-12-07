![Portada Predix](desing/recursos-graficos/portada-predix.jpg)

# Predix · Observatorio Predictivo Laboral y Educativo

**Alcance Regional:** Argentina, Chile y Uruguay (Cono Sur)  
**Programa:** InnovaLab  

**Predix** es una plataforma de **análisis e inteligencia regional** que integra información **socioeconómica, laboral y educativa** a partir de series históricas y datos de fuentes oficiales y especializadas (ministerios de educación y trabajo, institutos estadísticos nacionales, OIT, Banco Mundial y ESCO).
Mediante el procesamiento de estos datos y la aplicación de **modelos analíticos y estadísticos**, permite identificar tendencias y analizar la evolución del empleo, los salarios reales/PPA, la graduación universitaria, las brechas de género y el impacto de la inteligencia artificial en cinco **sectores estratégicos**: *Tecnología, Economía del Conocimiento, Salud, Energía y Turismo.* 

 
---

## Qué ofrece el producto

* **Panorama Regional y Proyecciones:** Series históricas armonizadas entre Argentina, Chile y Uruguay con modelos de tendencia y conos de incertidumbre al 95% de confianza.
* **Índice Sintético de Empleabilidad (ISE):** Ranking comparativo de 436 ocupaciones (CIUO-08) combinando demanda laboral neta, salario en USD PPA y riesgo de automatización por IA (OIT WP 140).
* **Educación Superior y Brechas de Habilidades:** Seguimiento de titulados por carrera e institución (homologados vía UNESCO CINE-F 2013), densidad profesional, desajuste educativo y cruce con competencias esenciales/opcionales de ESCO.
* **Diagnóstico de Género:** Análisis de paridad en graduación, empleo y brecha salarial bajo el estándar internacional EIGE/OIT (40%–60%).
* **Pulso Laboral:** Monitoreo observacional de ofertas reales de empleo (LinkedIn) por sector y provincia.
* **Indicadores Experimentales:** Modelos analíticos propios (*Moctezuma*, *Ludita*, *Reina Roja* y *Sísifo*) para evaluar velocidad de recambio tecnológico, sustitución vs. complementariedad e hiperespecialización.
* **Asistente Conversacional "Pixi":** Copiloto integrado con verificación determinista de cifras contra la base de datos (principio *anti-alucinación*).
* **Gestión de Datos y Roles:** Carga manual auditada con validación de esquemas, historial inmutable de revisiones (`data_revisions`) y control de acceso para perfiles *Consultas*, *Editor* y *Administrador*.

---

## Vista Previa del Producto

### Interfaz de la Plataforma (Frontend)

| Inicio y Resumen | Panorama Regional |
| :---: | :---: |
| ![Inicio](frontend/frontend/src/capturas/inicio.png) | ![Panorama Regional](frontend/frontend/src/capturas/panorama-regional-nuevo.png) |

| Análisis de Sectores | Detalle de Ocupación y Habilidades |
| :---: | :---: |
| ![Sectores](frontend/frontend/src/capturas/Sectores-nuevo.png) | ![Detalle de Ocupación](frontend/frontend/src/capturas/detalle-ocupacion.png) |

### Visualizaciones del Motor Analítico (Data Analytics)

| Proyecciones Sectoriales (IC 95%) | Ranking Universitario Regional | Contexto Educativo-Laboral |
| :---: | :---: | :---: |
| ![Proyecciones](data_analytics/docs/img/muestra_proyeccion_fanchart.png) | ![Ranking Regional](data_analytics/docs/img/muestra_ranking_regional.png) | ![Contexto Empleo](data_analytics/docs/img/muestra_contexto_empleo.png) |

* **Prototipo Interactivo (Figma):** [Ver Prototipo Navegable](https://www.figma.com/design/W3S2E5N9MKzAYEp90N9QhP/Gisella-Franco-s-team-library?node-id=3316-2&t=ehEecnaBA0vnpZFF-1)
* **Tablero de Arquitectura y UX (Miro):** [Ver Tablero Central](https://miro.com/app/board/uXjVHl5OIvM=/?share_link_id=915102261259)

---

## Stack Tecnológico Resumido

| Área | Tecnologías Principales |
| :--- | :--- |
| **Data Analytics** | Python 3.11+, Pandas, NumPy, SciPy, Statsmodels, Matplotlib, Configuraciones YAML |
| **Backend & API** | FastAPI, PostgreSQL 17 (Docker / Supabase), SQLAlchemy, Alembic, APScheduler, Ollama / OpenRouter |
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS, shadcn/ui, Recharts, Zod, TanStack Query, nuqs, lucide-react |
| **Testing & QA** | Pytest (282 tests en Backend), Playwright (E2E y API Testing), Lighthouse (Performance y Accesibilidad), QA Manual Exploratorio |
| **Diseño UX/UI** | Figma, Stitch, Miro, Adobe Illustrator |

---

## Cómo hacerlo funcionar (Guía Rápida)

### Requisitos previos
* **Python 3.11+**, **Node.js 20.9+** y **Git**.
* **Docker Desktop** (para levantar la base PostgreSQL local).

### 1. Clonar el repositorio
```bash
git clone https://github.com/e19-innovalab/observa_tendencias.git
cd observa_tendencias
```

### 2. Levantar el Backend (API + Base de Datos)
El backend se ejecuta en el puerto `8010`.

```bash
cd backend/backend

# 1. Crear y activar entorno virtual
python -m venv .venv
# En Windows (PowerShell): .venv\Scripts\Activate.ps1
# En Linux / macOS:        source .venv/bin/activate

# 2. Instalar dependencias y configurar variables de entorno
pip install -e ".[dev]"
cp .env.example .env   # En Windows: copy .env.example .env

# 3. Iniciar PostgreSQL, correr migraciones y cargar semillas
docker compose up -d
alembic upgrade head
python -m seeds.load

# 4. Ingestar fuentes oficiales, matrices analíticas y recalcular indicadores
python -m app.jobs.run --all
python -m app.ingestion.load_analytics
python -m app.jobs.recompute

# 5. Crear un usuario local para iniciar sesión en el Frontend
python -m app.jobs.create_user

# 6. Iniciar el servidor FastAPI
uvicorn app.main:app --reload --port 8010
```
* **Swagger Docs:** `http://localhost:8010/docs`
* **Explorer (herramienta de revisión en vivo):** `http://localhost:8010/explorer`

### 3. Levantar el Frontend
El frontend se desarrolla en la carpeta `frontend/frontend` y corre en el puerto `3000`:

```bash
cd frontend/frontend

# 1. Instalar dependencias
npm install

# 2. Configurar variables de entorno
cp .env.example .env.local   # En Windows: copy .env.example .env.local
                             # Apunta por defecto a NEXT_PUBLIC_API_URL=http://localhost:8010

# 3. Levantar el servidor de desarrollo
npm run dev                  # Abre http://localhost:3000
```
*(Nota: Si el backend no está levantado o `NEXT_PUBLIC_USE_MOCKS=true`, la plataforma permite visualizarse con datos de ejemplo).*

### 4. Ejecutar el Pipeline de Data Analytics (Opcional / Laboratorio)
Para regenerar las tablas analíticas, gráficos estáticos y la matriz de habilidades e IA desde cero:

```bash
cd data_analytics
python -m venv .venv && .venv\Scripts\Activate.ps1
pip install -r requirements.txt

python pipeline.py --etapa 1
python pipeline.py --etapa 2 --force
python pipeline.py --etapa 3
python generar_matriz_habilidades_ia.py
```

### 5. Ejecutar las Pruebas Automatizadas (QA / Testing)
Desde `main`, pueden ejecutarse directamente las pruebas automatizadas de Backend y la validación estática de Frontend:

```bash
# Backend (282 pruebas automatizadas con SQLite en memoria)
cd backend/backend
pytest
# Nota: si el archivo .env define GOOGLE_CLIENT_ID, ejecutar con GOOGLE_CLIENT_ID="" pytest

# Frontend (chequeo de tipos y reglas de código)
cd ../../frontend/frontend
npx tsc --noEmit
npm run lint
```

La suite automatizada End-to-End y de API en **Playwright** (`api.spec.js` y `navegacion.spec.js`) se encuentra en la rama [`testing/pruebas`](https://github.com/e19-innovalab/observa_tendencias/tree/testing/pruebas/tester). Con el backend (`:8010`) y el frontend (`:3000`) levantados (o apuntando a producción en `tester/usuario.json`), se ejecuta con:

```bash
cd tester
npm install
npx playwright install chromium
npm test               # Corre pruebas de API y navegación E2E
npm run reporte        # Abre el reporte visual con capturas
```

---

## Resumen de Pruebas y Resultados

El aseguramiento de calidad de **Predix** combinó **pruebas automatizadas** (unitarias, integración, E2E y análisis estático) con **pruebas manuales funcionales y exploratorias** realizadas de forma colaborativa por el equipo entre el **14/11/2026 y el 07/12/2026** (**8 ciclos documentados** y **52 casos registrados**, más auditoría Lighthouse en escritorio y móvil).

### Modalidad y contexto técnico de prueba
* **Modalidad:** Pruebas manuales exploratorias/funcionales + pruebas automatizadas (`pytest`, `tsc`/`eslint`, `Playwright`) + auditoría automatizada con **Lighthouse**.
* **Entornos evaluados:**
  * **Producción:** `https://predix-silk.vercel.app` + API `https://observa-tendencias.onrender.com` (Supabase).
  * **Test (`frontend_minimal`):** `https://observa-tendencias.vercel.app`.
  * **Local:** `http://localhost:3000` + `http://localhost:8010` (PostgreSQL 17 en Docker).
* **Dispositivos, SO y navegadores:** Computadora de escritorio/notebook (**Windows 11**) y dispositivo móvil (**Android** + vista responsive `412×968` en Chrome DevTools); pruebas ejecutadas en **Google Chrome** (`v158.0.8127.108` en pruebas manuales y auditoría Lighthouse) y **Chromium** (Playwright).
* **Nota de infraestructura:** La API productiva corre en el plan gratuito de Render; ante inactividad puede demorar ~60–72 segundos en responder la primera solicitud (*cold start*) y luego opera con normalidad.

### Resultados por tipo de prueba
* **Pruebas de Backend (`pytest` en `backend/backend/tests/`):** **282 pruebas automatizadas** aprobadas en memoria que validan conectores oficiales, cálculo del ISE, tendencias, homologaciones, validación de cargas manuales y verificación anti-alucinación de cifras en *Pixi*.
* **Validación de Frontend:** Chequeo estático con `tsc --noEmit` y `npm run lint` sin errores bloqueantes.
* **Pruebas Automáticas E2E y API (`Playwright`, rama [`testing/pruebas`](https://github.com/e19-innovalab/observa_tendencias/tree/testing/pruebas/tester)):** **23/23 pruebas aprobadas** tanto en local (19/11) como contra el sitio publicado en producción (26/11 y 27/11), validando `/health`, catálogos de países y sectores, login/logout, saludo dinámico, carga sin errores de las **13 vistas del menú**, menú *Experimentales* y pestañas de *Género*.
* **Pruebas Manuales y Revisión de Datos (Ciclos C1–C8):**
  * **Revisión de datos propuestos al Backend (C3, 23/11):** Evaluación de 10 fuentes/archivos propuestos por Data Analytics (2 integrados vía API oficial —ILOSTAT ocupados con educación superior por sexo y SIES Chile— y 6 descartados con criterio técnico documentado).
  * **Recorridos exploratorios en Producción y Local (C4–C7, 23/11–03/12):** Validación de ingreso con Google, *Pixi*, buscador, responsividad móvil/escritorio, *Panorama*, *Sectores*, *Ocupaciones*, *Habilidades*, *Género* y *Experimentales* (27 hallazgos relevados con evidencias y capturas).
  * **Re-test directo por API (C8, 05/12):** Verificación de 10 hallazgos reportados para diferenciar defectos de interfaz de limitaciones propias de las fuentes oficiales (6 confirmados como cobertura de fuente, 2 con causa raíz identificada para corrección).

### Accesibilidad y Performance (Lighthouse)
Auditorías ejecutadas el **07/12/2026** sobre el sitio en producción (`https://predix-silk.vercel.app/`), evaluando tanto la **zona pública** (landing) como la **zona privada autenticada** (`/habilidades`):

| Vista y dispositivo | Performance | Accesibilidad | Buenas Prácticas | SEO | FCP | LCP | CLS |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Landing (`/`) — Escritorio** | **94 / 100** | **96 / 100** | **100 / 100** | **100 / 100** | `0.6 s` | `0.8 s` | `0` |
| **Landing (`/`) — Móvil** | **96 / 100** | **96 / 100** | **100 / 100** | **100 / 100** | `1.1 s` | `1.1 s` | `0` |
| **Zona privada (`/habilidades`) — Escritorio** | **100 / 100** | **91 / 100** | **100 / 100** | **100 / 100** | `0.3 s` | `0.7 s` | `0` |
| **Zona privada (`/habilidades`) — Móvil (`412×968`)** | **87 / 100** | **91 / 100** | **100 / 100** | **100 / 100** | `1.1 s` | `2.9 s` | `0` |

* **Observación:** Todas las auditorías obtuvieron **100/100** en Buenas Prácticas y SEO, **≥ 91/100** en Accesibilidad (en rango verde; el único detalle menor corresponde a contraste puntual en textos secundarios) y estabilidad visual perfecta (`CLS = 0`). En Performance, la zona pública alcanza `94–96` y la vista interna `/habilidades` alcanza `100` en escritorio y `87` en móvil por la carga de componentes interactivos y datos.

| Reporte Lighthouse — Escritorio (`/`) | Reporte Lighthouse — Móvil (`/`) |
| :---: | :---: |
| ![Lighthouse Escritorio](tester/evidencias/lighthouse-desktop.png) | ![Lighthouse Móvil](tester/evidencias/lighthouse-mobile.png) |

El detalle completo de ciclos, entornos, hallazgos, checklist manual, capturas de la zona privada (`/habilidades`) y enlace a la planilla consolidada de QA se encuentra en [`tester/README.md`](tester/README.md).

---

## Documentación Detallada por Módulo

Para mantener este documento ágil, la especificación profunda de cada área se encuentra en su propio `README`:

* **Data Analytics ([`data_analytics/README.md`](data_analytics/README.md)):** Detalla la metodología científica, el inventario completo de fuentes oficiales de Argentina, Chile y Uruguay, las reglas de homologación internacional (CINE-F, CIIU, CIUO-08, ESCO) y las fórmulas matemáticas con las que fueron calculados todos los índices y proyecciones.
* **Backend y Despliegue ([`backend/README.md`](backend/README.md) y [`backend/docs/despliegue.md`](backend/docs/despliegue.md)):** Explica la arquitectura de conectores automáticos, la configuración declarativa en archivos YAML, el funcionamiento del asistente *Pixi*, el flujo de carga manual de datos y la guía de despliegue en Supabase, Render y Vercel.
* **Frontend ([`frontend/frontend/README.md`](frontend/frontend/README.md)):** Documenta la instalación y scripts de Next.js, configuración de variables de entorno (`NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_USE_MOCKS`, `ADMIN_API_KEY` vía Route Handlers), arquitectura de carpetas (`src/app/`, `src/components/ui/`, `src/lib/schemas/api.ts`), validación de contratos con Zod y reglas de desarrollo del equipo de Frontend.
* **Diseño UX/UI ([`desing/README.md`](desing/README.md)):** Documenta el proceso de diseño UX/UI, incluyendo investigación y descubrimiento, arquitectura de información, flujos de navegación, definición de permisos por rol y diseño de interfaces e incluye los prototipos y enlaces a los espacios de trabajo en Figma, Miro y Google Drive.
* **Testing y QA ([`tester/README.md`](tester/README.md)):** Centraliza el registro de ciclos y resultados de QA (planilla consolidada de 52 casos en 8 ciclos), entornos de prueba, pruebas automáticas (`pytest`, `tsc`/`lint`, Playwright), checklist manual por sección y evidencias de Lighthouse.

---

## A futuro se incluirá

* **Ajuste y ampliación de indicadores y fuentes oficiales:** Refinamiento continuo de los indicadores existentes, incorporación de nuevas métricas socioeconómicas, laborales y educativas (incluyendo mayor cobertura en dimensiones de género, inclusión y discapacidad) y desarrollo de nuevos conectores automatizados.
* **Integración de más portales laborales:** Ampliación de las fuentes de *Pulso Laboral* sumando otros portales de empleo adicionales a LinkedIn para enriquecer la cobertura sectorial y territorial de la demanda laboral real.
* **Expansión geográfica a mercados clave de exportación de talento:** Incorporación progresiva de nuevos países estratégicos con fuerte intercambio y exportación de trabajo regional, como **Brasil, Estados Unidos, España y Reino Unido**, entre otros.
* **Selección de idioma (soporte multiidioma):** Internacionalización de la plataforma para permitir cambiar de idioma (español, inglés y portugués) y facilitar su uso por equipos, instituciones y usuarios fuera de Hispanoamérica.
* **Evolución del asistente *Pixi* y automatización en producción:** Suma de nuevas herramientas de consulta en *Pixi* (Titulados, Género e Indicadores por sector), búsqueda semántica de ocupaciones y programación automatizada de actualización periódica de fuentes en producción.
