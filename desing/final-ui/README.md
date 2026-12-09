# Diseños UI Finales (Alta Fidelidad)

Este directorio reúne las pantallas definitivas en alta fidelidad diseñadas para el **Observatorio**, organizadas por zona de navegación, niveles de permiso, módulos analíticos y estados de filtrado.

---

## 1. Zona Pública (`01_public-zone`)

* **Acceso:** Público general (sin autenticación requerida).
* **Propósito:** Comunicar la propuesta de valor de la plataforma y gestionar el flujo de onboarding, registro e inicio de sesión de los usuarios.

### Landing Page
![Landing Page](./01_public-zone/1.1-landing-page.png)

### Iniciar Sesión (Login)
![Iniciar Sesión](./01_public-zone/1.2-login.png)

### Registrarse (Sign Up)
![Registrarse](./01_public-zone/1.3-registrarse.png)

---

## 2. Zona Privada (`02_private-zone`)

* **Acceso:** Todos los roles autenticados (`Consultas`, `Editor` y `Administrador`).

### Inicio (Dashboard Principal)
* **Propósito:** Vista de bienvenida con accesos directos a los módulos analíticos y resumen general del ecosistema del Observatorio.

![Inicio](./02_private-zone/2.0-inicio.png)

---

### Panorama Regional
* **Propósito:** Comparar indicadores socioeconómicos y laborales clave a nivel regional.
* **Comportamiento UI:** Incluye cabecera de navegación persistente (*menú sticky*) al realizar desplazamiento vertical para mantener los filtros accesibles.

**Vista general:**
![Panorama Regional](./02_private-zone/2.1.1-panorama-regional.png)

<details>
<summary>Ver comportamiento con menú sticky al hacer scroll</summary>

![Panorama Regional Sticky](./02_private-zone/2.1.2-panorama-regional-con-menu-sticky.png)
</details>

---

### Sectores
* **Propósito:** Analizar el desempeño, la estructura de talento y la dinámica laboral desagregada por actividad económica.

**Subvista 1 — Índice de empleabilidad (ISE) sectorial:**
![Sectores ISE](./02_private-zone/2.2.1-sectores_indice-de-empleabilidad-ise-sectorial.png)

**Subvista 2 — Densidad profesional:**
![Sectores Densidad Profesional](./02_private-zone/2.2.2-sectores_densidad-profesional.png)

**Subvista 3 — Personas ocupadas:**
![Sectores Personas Ocupadas](./02_private-zone/2.2.3-sectores_personas-ocupadas.png)

---

### Ocupaciones
* **Propósito:** Explorar la evolución laboral, la demanda y la composición etaria por ocupación específica.

**Subvista 1 — Índice de empleabilidad (ISE):**
![Ocupaciones ISE](./02_private-zone/2.3.1-ocupaciones_indice-de-empleabilidad-ise.png)

**Subvista 2 — Brecha generacional:**
![Ocupaciones Brecha Generacional](./02_private-zone/2.3.2-ocupaciones_brecha-generacional.png)

**Subvista 3 — Ocupaciones en movimiento:**
![Ocupaciones en Movimiento](./02_private-zone/2.3.3-ocupaciones_ocupaciones-en-movimiento.png)

---

### Habilidades y Formación
* **Propósito:** Identificar las brechas entre la demanda del mercado laboral y la oferta formativa para anticipar necesidades futuras de talento.

**Subvista 1 — Brecha de habilidades:**
![Habilidades y Formación - Brecha de habilidades](./02_private-zone/2.5.1-habilidades-y-formacion_brecha-de-habilidades.png)

---

### Género
* **Propósito:** Diagnosticar la participación de las mujeres en la formación y el empleo por sector, evaluando brechas salariales y paridad en Argentina, Chile y Uruguay.
* **Comportamiento UI:** Las visualizaciones se actualizan dinámicamente según el cruce de los selectores de **País** y **Sector**.

#### Subvista 1 — Personas ocupadas y salarios
**Estado por defecto (Todos los países + todos los sectores):**
![Género Personas Ocupadas - Todos los países y sectores](./02_private-zone/2.6.1.1-genero_personas-ocupadas-y-salarios_todos-los-paises-mas-todos-los-sectores.png)

<details>
<summary>Ver variaciones por combinación de filtros (3 estados)</summary>

* **Un país + todos los sectores:**
![Género Personas Ocupadas - Un país y todos los sectores](./02_private-zone/2.6.1.2-genero_personas-ocupadas-y-salarios_un-pais-mas-todos-los-sectores.png)

* **Todos los países + un sector:**
![Género Personas Ocupadas - Todos los países y un sector](./02_private-zone/2.6.1.3-genero_personas-ocupadas-y-salarios_todos-los-paises-mas-un-sector.png)

* **Un país + un sector:**
![Género Personas Ocupadas - Un país y un sector](./02_private-zone/2.6.1.4-genero_personas-ocupadas-y-salarios_un-pais-mas-un-sector.png)
</details>

#### Subvista 2 — Titulados por sexo
**Estado por defecto (Todos los países + todos los sectores):**
![Género Titulados - Todos los países y sectores](./02_private-zone/2.6.2.1-genero_titulados-por-sexo_todos-los-paises-mas-todos-los-sectores.png)

<details>
<summary>Ver variaciones por combinación de filtros (3 estados)</summary>

* **Un país + todos los sectores:**
![Género Titulados - Un país y todos los sectores](./02_private-zone/2.6.2.2-genero_titulados-por-sexo_un-pais-mas-todos-los-sectores.png)

* **Todos los países + un sector:**
![Género Titulados - Todos los países y un sector](./02_private-zone/2.6.2.3-genero_titulados-por-sexo_todos-los-paises-mas-un-sector.png)

* **Un país + un sector:**
![Género Titulados - Un país y un sector](./02_private-zone/2.6.2.4-genero_titulados-por-sexo_un-pais-mas-un-sector.png)
</details>

---

## 3. Gestión y Administración (`02_private-zone/administracion`)

### Gestión de Usuarios
* **Acceso:** Exclusivo perfil `Administrador`.
* **Propósito:** Administrar el alta, edición, asignación de roles y baja de cuentas dentro de la plataforma.
* **Comportamiento UI:** El alta de nuevos perfiles se resuelve mediante una ventana modal superpuesta sin abandonar la tabla principal.

**Listado y administración de cuentas:**
![Gestión de Usuarios](./02_private-zone/administracion/3.1.1-administracion_gestion-de-usuarios.png)

<details>
<summary>Ver modal / pop-up de creación de cuenta</summary>

![Pop-up Crear Cuenta](./02_private-zone/administracion/3.1.2-administracion_gestion-de-usuarios_pop-up-crear-cuenta.png)
</details>

### Gestión y Carga de Datos
* **Acceso:** Perfiles `Editor` y `Administrador`.
* **Propósito:** Centralizar la carga, actualización y mantenimiento de los datasets que alimentan los tableros del Observatorio.

![Carga de Datos](./02_private-zone/administracion/3.2-administracion_carga-de-datos.png)