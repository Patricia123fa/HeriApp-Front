export const TIPOS_OBRA = [
  "escultura",
  "pintura",
  "arquitectura",
  "arte_urbano",
  "fotografia",
  "ceramica",
  "mosaico",
  "grabado",
];

export const TIPO_OBRA_LABELS = {
  escultura: "Escultura",
  pintura: "Pintura",
  arquitectura: "Arquitectura",
  arte_urbano: "Arte urbano",
  fotografia: "Fotografia",
  ceramica: "Ceramica",
  mosaico: "Mosaico",
  grabado: "Grabado",
};

export function normalizeTagsInput(value) {
  if (Array.isArray(value)) {
    return [...new Set(value.map((tag) => String(tag || "").trim()).filter(Boolean))];
  }

  return [...new Set(
    String(value || "")
      .split(",")
      .map((tag) => tag.trim())
      .filter(Boolean)
  )];
}

/**
 * @typedef {Object} PuntoInteresDTO
 * @property {number=} id
 * @property {string} nombre
 * @property {string} tipo
 * @property {string=} descripcion
 * @property {string=} imagenUrl
 * @property {number} fecha
 * @property {number} latitud
 * @property {number} longitud
 * @property {string=} pais
 * @property {string=} region
 * @property {string=} ciudad
 * @property {number=} creadorId
 * @property {string=} creadorUsername
 * @property {string[]} tags
 */

/**
 * @typedef {Object} PerfilDTO
 * @property {string=} username
 * @property {string=} bio
 * @property {string=} fotoPerfilUrl
 */

/**
 * @typedef {Object} UsuarioDTO
 * @property {number=} id
 * @property {string} username
 * @property {string} nombre
 * @property {string} apellido
 * @property {string=} bio
 * @property {string=} fotoPerfilUrl
 * @property {string} mail
 */
