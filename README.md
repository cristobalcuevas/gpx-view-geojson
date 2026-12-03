# Estructura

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

## 2. Qué contiene la demo

Un mapa de la región del Biobio con sus ciudades de interes y un GeoJSON de ejemplo.

Para probar un recorrido real, utiliza el botón **Cargar GPX**. El GPX se procesa localmente en el navegador.

## 3. Sustituir el mapa de ejemplo por Natural Earth

1. Descarga los datos desde https://www.naturalearthdata.com/downloads/
2. Para este tipo de mapa regional, comienza con los datos vectoriales de escala 1:10m.
3. Puedes utilizar QGIS para abrir los shapefiles, seleccionar las capas necesarias, recortarlas al área de interés y exportarlas como GeoJSON.
4. Guarda las capas resultantes en `public/data/regional.geojson`.
5. Conserva o adapta la propiedad `kind` de cada Feature para que coincida con los estilos del código:
   - `land`
   - `lake`
   - `river`
   - `road`
   - `city`

Natural Earth no tiene tanto detalle. Para caminos, calles y senderos de ciclismo, activa la capa OpenStreetMap.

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
