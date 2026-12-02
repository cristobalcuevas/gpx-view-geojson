# Demo Astro + Leaflet para recorridos ciclistas

Este proyecto reproduce la arquitectura que identificamos en el código de la Vuelta del Biobío:

- Astro como estructura de la página.
- Leaflet 1.9.4 para el mapa.
- GeoJSON para dibujar cartografía regional vectorial.
- GPX cargado localmente desde el navegador.
- Chart.js para el perfil de elevación.
- Marcador sincronizado entre el perfil y el mapa.
- Capa OpenStreetMap opcional.

## 1. Requisitos

Instala Node.js LTS. Luego, desde esta carpeta:

```bash
npm install
npm run dev
```

Abre la URL local que indique Astro, normalmente `http://localhost:4321`.

## 2. Qué contiene la demo

`public/data/regional.geojson` es una geometría MUY simplificada de demostración para probar los estilos y la capa GeoJSON. **No es un extracto oficial de Natural Earth ni tiene precisión cartográfica.**

`public/data/demo-route.json` contiene un recorrido y elevaciones ficticias. Solo sirve para probar el trazado, el perfil y el control deslizante.

Para probar un recorrido real, utiliza el botón **Cargar GPX**. El GPX se procesa localmente en el navegador.

## 3. Sustituir el mapa de ejemplo por Natural Earth

1. Descarga los datos desde https://www.naturalearthdata.com/downloads/
2. Para este tipo de mapa regional, comienza con los datos vectoriales de escala 1:10m.
3. Puedes utilizar QGIS para abrir los shapefiles, seleccionar las capas necesarias, recortarlas al área de interés y exportarlas como GeoJSON.
4. Guarda el resultado como `public/data/regional.geojson`.
5. Conserva o adapta la propiedad `kind` de cada Feature para que coincida con los estilos del código:
   - `land`
   - `lake`
   - `river`
   - `road`
   - `city`

Natural Earth no es un callejero detallado. Para caminos, calles y senderos de ciclismo, activa la capa OpenStreetMap o utiliza un proveedor de teselas que permita el uso que necesitas.

## 4. Formato GeoJSON esperado

El componente utiliza un `FeatureCollection`. Cada Feature puede tener una propiedad `kind`:

```json
{
  "type": "Feature",
  "properties": { "kind": "city", "name": "Concepción" },
  "geometry": {
    "type": "Point",
    "coordinates": [-73.05002, -36.83001]
  }
}
```

Recuerda que GeoJSON almacena las coordenadas como `[longitud, latitud]`, mientras Leaflet suele recibir `[latitud, longitud]` en sus funciones de marcadores y líneas.

## 5. Notas sobre OpenStreetMap

La capa estándar de teselas de OpenStreetMap está incluida para pruebas. Respeta la política de uso de su servidor de teselas:
https://operations.osmfoundation.org/policies/tiles/

Para producción con tráfico relevante, utiliza un proveedor de teselas apropiado o aloja tus propias teselas. Mantén siempre la atribución correspondiente.

## 6. Mejoras siguientes

- Leer GPX con múltiples segmentos y tracks.
- Obtener elevación real mediante un DEM (modelo digital de elevación).
- Calcular distancia acumulada y desnivel positivo con filtrado de ruido.
- Crear perfiles por etapa y varias rutas.
- Incorporar un selector de capas y leyenda.
