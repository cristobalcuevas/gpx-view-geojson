import L from "leaflet";
import Chart from "chart.js/auto";
import { parseGpx, processRoute } from "./route-data.js";

const mapElement = document.querySelector("#map");

// El módulo puede cargarse en páginas que no incluyan un mapa.
if (mapElement) {
  const map = L.map(mapElement, {
    zoomControl: false,
    scrollWheelZoom: false,
    preferCanvas: false
  });
  map.setView([-36.9, -72.8], 8);

  L.control.zoom({ position: "topright" }).addTo(map);
  L.control.scale({ imperial: false, position: "bottomleft" }).addTo(map);

  const routeLayer = L.featureGroup().addTo(map);
  let positionMarker = null;
  let activeRoute = null;
  let elevationChart = null;

  // Elementos de interfaz opcionales: su ausencia nunca detiene el procesamiento.
  const ui = {
    file: document.querySelector("#gpx-file"),
    slider: document.querySelector("#route-slider"),
    reading: document.querySelector("#profile-reading"),
    chart: document.querySelector("#elevation-chart"),
    fitButton: document.querySelector("#fit-route"),
    distance: document.querySelector("#distance-value"),
    ascent: document.querySelector("#ascent-value"),
    maxElevation: document.querySelector("#max-elevation-value"),
    minElevation: document.querySelector("#min-elevation-value"),
    pointCount: document.querySelector("#points-value"),
    elevationRange: document.querySelector("#elevation-range")
  };

  function setText(element, value) {
    if (element) element.textContent = value;
  }

  function renderSummary(summary) {
    setText(ui.distance, `${summary.distanceKm.toFixed(1)} km`);
    setText(ui.ascent, `${Math.round(summary.ascentM)} m`);
    setText(ui.maxElevation, summary.maxElevationM === null ? "— m" : `${Math.round(summary.maxElevationM)} m`);
    setText(ui.minElevation, summary.minElevationM === null ? "— m" : `${Math.round(summary.minElevationM)} m`);
    setText(ui.pointCount, String(summary.pointCount));
    if (summary.minElevationM === null || summary.maxElevationM === null) {
      setText(ui.elevationRange, "Sin datos");
    } else {
      setText(ui.elevationRange, `${Math.round(summary.minElevationM)}–${Math.round(summary.maxElevationM)} m s. n. m.`);
    }
  }

  function updatePosition(index) {
    if (!activeRoute?.points?.length) return;
    const point = activeRoute.points[Number(index)];
    if (!point) return;

    if (positionMarker) {
      positionMarker.setLatLng([point.coord[1], point.coord[0]]);
    }

    setText(ui.reading, `${point.distance.toFixed(2)} km · ${point.elevation === null
      ? "Sin dato de elevación"
      : `${Math.round(point.elevation)} m s. n. m.`}`);

    if (elevationChart) {
      elevationChart.setActiveElements([{ datasetIndex: 0, index: Number(index) }]);
      elevationChart.update("none");
    }
  }

  function renderElevationChart() {
    if (!ui.chart || !activeRoute) return;
    if (elevationChart) elevationChart.destroy();

    elevationChart = new Chart(ui.chart, {
      type: "line",
      data: {
        labels: activeRoute.points.map(point => point.distance.toFixed(2)),
        datasets: [{
          label: "Elevación",
          data: activeRoute.points.map(point => point.elevation),
          borderColor: "#146f49",
          backgroundColor: "rgba(20,111,73,.12)",
          borderWidth: 2,
          pointRadius: 0,
          pointHitRadius: 10,
          fill: true,
          tension: 0.18,
          spanGaps: true
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        interaction: { intersect: false, mode: "index" },
        plugins: { legend: { display: false } },
        scales: {
          x: { title: { display: true, text: "Distancia (km)" }, ticks: { maxTicksLimit: 10 } },
          y: { title: { display: true, text: "Elevación (m)" }, beginAtZero: false }
        },
        onClick: (_event, elements) => {
          if (!elements.length) return;
          const index = elements[0].index;
          if (ui.slider) ui.slider.value = String(index);
          updatePosition(index);
        }
      }
    });
  }

  /** Recibe datos ya procesados; dibuja el mapa y las visualizaciones disponibles. */
  function displayRoute(routeData, label = "Recorrido cargado") {
    if (!routeData?.coordinates || routeData.coordinates.length < 2) {
      throw new Error("El recorrido no contiene suficientes coordenadas.");
    }

    activeRoute = routeData;
    routeLayer.clearLayers();

    const latLngs = routeData.coordinates.map(([lon, lat]) => [lat, lon]);
    L.polyline(latLngs, {
      color: "#ffffff", weight: 8, opacity: 0.95, interactive: false, noClip: true
    }).addTo(routeLayer);
    L.polyline(latLngs, {
      color: "#1447ce", weight: 4.7, opacity: 1, noClip: true
    }).bindTooltip(label, { sticky: true }).addTo(routeLayer);

    const start = routeData.coordinates[0];
    const end = routeData.coordinates.at(-1);
    L.circleMarker([start[1], start[0]], {
      radius: 7, color: "#ffffff", weight: 2, fillColor: "#146f49", fillOpacity: 1
    }).bindTooltip("Partida").addTo(routeLayer);
    L.circleMarker([end[1], end[0]], {
      radius: 7, color: "#142137", weight: 2, fillColor: "#ffffff", fillOpacity: 1
    }).bindTooltip("Llegada").addTo(routeLayer);

    if (positionMarker) positionMarker.remove();
    positionMarker = L.circleMarker([start[1], start[0]], {
      radius: 7, color: "#17294e", weight: 2, fillColor: "#b7f2cd",
      fillOpacity: 1, interactive: false
    }).addTo(map);

    if (routeLayer.getBounds().isValid()) {
      map.fitBounds(routeLayer.getBounds(), { padding: [28, 28], maxZoom: 12 });
    }

    if (ui.slider) {
      ui.slider.min = "0";
      ui.slider.max = String(routeData.points.length - 1);
      ui.slider.value = "0";
      ui.slider.disabled = false;
    }

    renderSummary(routeData.summary);
    renderElevationChart();
    updatePosition(0);
  }

  async function loadGeoJSON(url, options = {}) {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Error cargando ${url}: ${response.status}`);
    const data = await response.json();
    if (data.type !== "FeatureCollection") {
      throw new Error(`${url} no contiene un FeatureCollection válido`);
    }
    const layer = L.geoJSON(data, options).addTo(map);
    console.log(`Capa cargada: ${url} (${data.features.length} elementos)`);
    return layer;
  }

  async function initMapLayers() {
    map.getContainer().style.background = "#B9D7E5";
    ["land", "rivers", "roads", "railroads", "cities"].forEach(name => map.createPane(name));
    map.getPane("land").style.zIndex = 200;
    map.getPane("rivers").style.zIndex = 300;
    map.getPane("roads").style.zIndex = 400;
    map.getPane("railroads").style.zIndex = 450;
    map.getPane("cities").style.zIndex = 650;

    const landLayer = await loadGeoJSON("/data/land.geojson", {
      pane: "land",
      style: { color: "#A0AEA1", weight: 0.8, fillColor: "#F1F2E6", fillOpacity: 1 }
    });
    const riversLayer = await loadGeoJSON("/data/rivers.geojson", {
      pane: "rivers", style: { color: "#658DA2", weight: 1.2, opacity: 0.85 }
    });
    const roadsLayer = await loadGeoJSON("/data/roads.geojson", {
      pane: "roads", style: { color: "#C58B54", weight: 1.1, opacity: 0.85 }
    });
    const railroadsLayer = await loadGeoJSON("/data/railroads.geojson", {
      pane: "railroads", style: { color: "#55545C", weight: 1.2, opacity: 0.9, dashArray: "4 3" }
    });
    const citiesLayer = await loadGeoJSON("/data/cities.geojson", {
      pane: "cities",
      pointToLayer: (_feature, latlng) => L.circleMarker(latlng, {
        radius: 3, color: "#FFFFFF", weight: 1, fillColor: "#3A585E", fillOpacity: 1
      }),
      onEachFeature: (feature, layer) => {
        const name = feature.properties.NAME || feature.properties.name ||
          feature.properties.NAMEASCII || feature.properties.NAME_EN || "Localidad";
        layer.bindTooltip(name, {
          permanent: true, direction: "top", offset: [0, -4], className: "atlas-city"
        });
        layer.bindPopup(`<strong>${name}</strong>`);
      }
    });

    L.control.layers(null, {
      "Terreno": landLayer,
      "Ríos": riversLayer,
      "Carreteras": roadsLayer,
      "Ferrocarriles": railroadsLayer,
      "Ciudades": citiesLayer
    }, { collapsed: true }).addTo(map);
  }

  if (ui.slider) ui.slider.addEventListener("input", () => updatePosition(ui.slider.value));
  if (ui.fitButton) ui.fitButton.addEventListener("click", () => {
    if (routeLayer.getBounds().isValid()) map.fitBounds(routeLayer.getBounds(), { padding: [28, 28] });
  });

  if (ui.file) ui.file.addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const parsedPoints = parseGpx(await file.text());
      const routeData = processRoute(parsedPoints);
      displayRoute(routeData, file.name);
    } catch (error) {
      console.error(error);
      alert(error.message || "No se pudo leer el GPX.");
    }
    event.target.value = "";
  });

  async function init() {
    await initMapLayers();
    const response = await fetch("/data/demo-route.json");
    if (!response.ok) throw new Error("No se pudo cargar el recorrido de demostración.");
    const demo = await response.json();
    const points = demo.coordinates.map((coord, index) => ({
      coord,
      elevation: Number.isFinite(demo.elevations?.[index]) ? demo.elevations[index] : null,
      time: null
    }));
    displayRoute(processRoute(points), demo.label || "Recorrido de demostración");
    console.log("Cartografía y recorrido cargados correctamente");
  }

  init().catch(error => {
    console.error(error);
    mapElement.insertAdjacentHTML("beforeend",
      '<div style="padding:12px;color:#9b2525">Error cargando los datos del mapa. Revisa la consola.</div>');
  });
}
