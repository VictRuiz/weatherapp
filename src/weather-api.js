// API Configuration
const VISUAL_CROSSING_API_KEY = 'RLFXML8V3G5PZRS39CKSS3JQP'; // Reemplaza con tu clave API
const VISUAL_CROSSING_BASE_URL = 'https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline';

/**
 * Obtiene los datos meteorológicos de una ubicación específica
 * @param {string} location - Nombre de la ciudad o ubicación
 * @returns {Promise<Object>} - Datos meteorológicos de la API
 */
export async function getWeatherData(location) {
    try {
        // Elementos que queremos obtener de la API
        const elements = 'datetime,tempmax,tempmin,temp,feelslike,humidity,precip,precipprob,precipcover,snow,snowdepth,windspeed,winddir,pressure,cloudcover,visibility,solarradiation,solarenergy,uvindex,sunrise,sunset,moonphase,conditions,description,icon,stations';
        
        const url = `${VISUAL_CROSSING_BASE_URL}/${encodeURIComponent(location)}?unitGroup=metric&key=${VISUAL_CROSSING_API_KEY}&contentType=json&include=current&elements=${encodeURIComponent(elements)}`;
        
        const response = await fetch(url, { mode: 'cors' });
        
        if (!response.ok) {
            if (response.status === 400) {
                throw new Error('Ubicación no encontrada. Por favor, verifica el nombre de la ciudad.');
            } else if (response.status === 401) {
                throw new Error('Error de autenticación. La clave API no es válida.');
            } else if (response.status === 429) {
                throw new Error('Demasiadas solicitudes. Has excedido el límite de la API.');
            } else {
                throw new Error(`Error al obtener datos del clima (${response.status}). Intenta de nuevo.`);
            }
        }
        
        const data = await response.json();
        return data;
    } catch (error) {
        // Si es un error de red
        if (error.message.includes('Failed to fetch') || error.name === 'TypeError') {
            throw new Error('Error de conexión. Verifica tu conexión a internet.');
        }
        
        throw error;
    }
}
