# HERI Front

Frontend de HERI, una aplicación web para explorar arte urbano y patrimonio en mapa, consultar puntos de interés, seguir rutas y realizar acciones de usuario como login, valoraciones o guardado de rutas.

## Tecnologías

- React
- Vite
- Tailwind CSS
- Google Maps con `@vis.gl/react-google-maps`

## Requisitos

- Node.js
- Backend de HERI disponible, por defecto en `http://localhost:8080`

## Instalación

```bash
npm install
```

## Ejecución en desarrollo

```bash
npm run dev
```

## Build de producción

```bash
npm run build
```

## Variables de entorno

Para que el frontend pueda conectarse correctamente al backend y al mapa, hay que crear un archivo `.env` en la raíz del proyecto.

Las variables principales son estas:

- `VITE_API_BASE_URL`: URL base del backend. Será `http://localhost:8080`.
- `VITE_GOOGLE_MAPS_API_KEY`: clave de Google Maps necesaria para cargar el mapa.
- `VITE_PERFIL_ENDPOINT`: endpoint usado para operaciones relacionadas con perfil.

Ejemplo:

```env
VITE_API_BASE_URL=http://localhost:8080
VITE_GOOGLE_MAPS_API_KEY=tu_clave_de_google_maps
VITE_PERFIL_ENDPOINT=/api/perfiles/me
```

## Estructura básica

- `src/pages`: páginas principales de la aplicación.
- `src/components`: componentes reutilizables.
- `src/components/inicio`: componentes específicos de la pantalla principal y del mapa.
- `src/services`: llamadas al backend.
- `src/hooks`: hooks personalizados.
- `src/utils`: utilidades auxiliares.

## Funcionalidades principales

- Visualización de puntos de interés sobre Google Maps.
- Búsqueda y filtrado por ciudad, tags y distancia.
- Trazado de rutas en el mapa.
- Registro y login de usuarios.
- Valoración de obras.
- Gestión de rutas guardadas y rutas creadas.

## Versión móvil

La interfaz es responsive y adapta varias partes importantes a móvil:

- El panel lateral de escritorio se transforma en un panel inferior desplegable.
- Las fichas de detalle y el formulario de alta en mapa se muestran como paneles inferiores en móvil.
- En `InicioMap.jsx` se usa `isMobile` para cambiar el renderizado entre `InfoWindow` en escritorio y bottom sheets en móvil.
- Se usan clases responsive de Tailwind como `sm:hidden` y `hidden sm:block`
- Se ajustan alturas y scroll para que el contenido siga siendo usable en pantallas pequeñas.

## Notas

- La pantalla principal está organizada alrededor de `Inicio.jsx`, `Aside.jsx` e `InicioMap.jsx`
- El estado de la aplicación se maneja principalmente con `useState`, `useEffect` y `useMemo`
