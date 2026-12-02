/**
 * Procesamiento independiente de recorridos GPX y datos de demostración.
 * No accede al DOM, Leaflet ni Chart.js.
 */

function haversineKm(a, b) {
  const toRad = value => value * Math.PI / 180;
  const [lon1, lat1] = a;
  const [lon2, lat2] = b;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const lat1Rad = toRad(lat1);
  const lat2Rad = toRad(lat2);
  const h = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) * Math.sin(dLon / 2) ** 2;
  return 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

export function parseGpx(text) {
  const xml = new DOMParser().parseFromString(text, "application/xml");
  if (xml.querySelector("parsererror")) {
    throw new Error("El archivo GPX no es XML válido.");
  }

  const trackPoints = [...xml.getElementsByTagNameNS("*", "trkpt")];
  const routePoints = [...xml.getElementsByTagNameNS("*", "rtept")];
  const sourcePoints = trackPoints.length ? trackPoints : routePoints;
  if (sourcePoints.length < 2) {
    throw new Error("No se encontraron suficientes puntos GPS.");
  }

  const points = sourcePoints.map(point => {
    const elevationElement = point.getElementsByTagNameNS("*", "ele")[0];
    const timeElement = point.getElementsByTagNameNS("*", "time")[0];
    const elevation = elevationElement ? Number(elevationElement.textContent) : null;
    return {
      coord: [Number(point.getAttribute("lon")), Number(point.getAttribute("lat"))],
      elevation: Number.isFinite(elevation) ? elevation : null,
      time: timeElement?.textContent ?? null
    };
  }).filter(point =>
    Number.isFinite(point.coord[0]) &&
    Number.isFinite(point.coord[1]) &&
    Math.abs(point.coord[0]) <= 180 &&
    Math.abs(point.coord[1]) <= 90
  );

  if (points.length < 2) {
    throw new Error("Las coordenadas GPS no son válidas.");
  }
  return points;
}

/** Recibe puntos {coord, elevation, time} y devuelve métricas y perfil. */
export function processRoute(points) {
  if (!Array.isArray(points) || points.length < 2) {
    throw new Error("El recorrido necesita al menos dos puntos.");
  }

  let distance = 0;
  let ascent = 0;
  let descent = 0;
  let maxElevation = null;
  let minElevation = null;
  let validElevationCount = 0;
  let previousValidElevation = null;

  const profile = points.map((point, index) => {
    if (index > 0) distance += haversineKm(points[index - 1].coord, point.coord);

    const elevation = Number.isFinite(point.elevation) ? point.elevation : null;
    if (elevation !== null) {
      validElevationCount += 1;
      maxElevation = maxElevation === null ? elevation : Math.max(maxElevation, elevation);
      minElevation = minElevation === null ? elevation : Math.min(minElevation, elevation);
      if (previousValidElevation !== null) {
        const delta = elevation - previousValidElevation;
        if (delta > 0) ascent += delta;
        else descent += Math.abs(delta);
      }
      previousValidElevation = elevation;
    }

    return {
      coord: point.coord,
      distance,
      elevation,
      time: point.time ?? null
    };
  });

  return {
    points: profile,
    coordinates: profile.map(point => point.coord),
    elevations: profile.map(point => point.elevation),
    summary: {
      distanceKm: distance,
      ascentM: ascent,
      descentM: descent,
      maxElevationM: maxElevation,
      minElevationM: minElevation,
      pointCount: profile.length,
      validElevationCount
    }
  };
}
