# Planner personal de búsqueda de empleo

Interfaz web privada para leer y actualizar una base de Notion. Incluye tablero por estado, lista, agenda de fechas, búsqueda, filtro de prioridad, edición de candidaturas y una contraseña de acceso.

## Vista previa visual

Puedes abrir `index.html` para ver el diseño con candidaturas ficticias. Esa vista previa sirve solo para revisar la apariencia: no guarda cambios ni se conecta a Notion hasta que la app se publique en un servicio compatible.

## Qué falta para tener una URL activa

Esta carpeta contiene los archivos de la app; todavía no está publicada ni tiene acceso a tu token de Notion. Para publicarla necesitarás una cuenta de alojamiento compatible con funciones de servidor (por ejemplo, Vercel) y añadir allí las variables privadas.

## Preparar el repositorio

1. Guarda esta carpeta en un repositorio **privado** de GitHub.
2. Desde Vercel, importa ese repositorio y crea el proyecto.
3. En la configuración del proyecto, añade estas variables de entorno para Production (y Preview solo si quieres usar las previsualizaciones):

   - `APP_PASSWORD`: una contraseña propia y larga para abrir la app.
   - `SESSION_SECRET`: valor aleatorio privado de al menos 32 caracteres.
   - `NOTION_API_TOKEN`: el token de API de tu conexión interna de Notion.
   - `NOTION_DATABASE_ID`: `43611c371ac980ccbb86e8cbc5999e39`.
   - `NOTION_TASKS_DATABASE_ID`: `43911c371ac98061879bf4f16a5052ec` (base `Tareas pendientes`).

4. Publica el proyecto. El alojamiento generará una URL. Abre esa URL, introduce `APP_PASSWORD` y comprueba que carga la base.

**No guardes el token de Notion en `index.html`, `app.js`, GitHub ni en el chat.** La app llama a Notion desde las funciones del servidor y no envía ese token al navegador.

## Estructura esperada en Notion

La app lee las propiedades que encuentre y genera el formulario a partir de sus tipos. La propiedad obligatoria de título de Notion se mantiene oculta en el formulario y se rellena automáticamente con el valor de `Puesto`. Para que las vistas principales queden bien etiquetadas, conviene tener:

- Una propiedad de título (Notion la requiere; la app la completa desde `Puesto`).
- Una propiedad `Etapa de candidatura` de tipo Select (Selección), con estas opciones: `Por revisar`, `Preparando solicitud`, `Solicitud enviada`, `Entrevista`, `Prueba`, `Oferta`, `Rechazada`, `Retirada` y `Sin respuesta`. Esta es la propiedad que mueve las tarjetas del tablero. La app conserva la propiedad antigua `Estado` si existe, pero no la usa para mover las candidaturas.
- La base `Tareas pendientes` debe incluir `Tarea` (título), `Candidatura` (relación con `Búsqueda de Trabajo`), `Fecha` (Date) y `Hecha` (Checkbox). Comparte ambas bases con la conexión interna de Notion.
- `Prioridad` (Select), `Próxima acción` (Text) y `Seguimiento` (Date).
- Una fecha llamada `Entrevista o prueba` (Date), si quieres usar la agenda para esos eventos.

Las propiedades admitidas para editar son título, texto, URL, selección, fecha, número, casilla, correo, teléfono y multiselección. Los valores vacíos se omiten al guardar para evitar borrar accidentalmente datos existentes. El idioma de la interfaz se puede cambiar desde el selector Español / English; la preferencia queda guardada en ese navegador.

## Limitaciones de esta primera versión

- La pestaña Agenda es una lista cronológica de entrevistas y seguimientos, no un calendario mensual.
- La app no manda notificaciones; muestra las fechas guardadas en Notion.
- La app permite adjuntar CV y cartas PDF a la página de candidatura en Notion.
- El botón «Eliminar candidatura» mueve la página a la papelera de Notion; desde Notion puedes restaurarla.
- La conexión de Notion debe estar asociada al mismo espacio de trabajo y añadida a la página de la base.
- Si Notion muestra un error de acceso, revisa la conexión y que el token siga vigente.
