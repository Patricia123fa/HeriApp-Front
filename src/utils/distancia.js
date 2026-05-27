// src/utils/distancia.js

/**
 * Calcula la distancia en kilómetros entre dos coordenadas geográficas
 */
export function calcularDistanciaKm(lat1, lon1, lat2, lon2) {
  // Radio de la Tierra en kilómetros
  const R = 6371; 
  
  // Convertimos las latitudes y longitudes de grados a radianes
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  // Devolvemos la distancia final en Km
  return R * c; 
}