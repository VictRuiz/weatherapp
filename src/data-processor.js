/**
 * Procesa los datos crudos de la API y extrae solo la información necesaria
 * @param {Object} rawData - Datos crudos de la API de Visual Crossing
 * @returns {Object} - Objeto con datos procesados y simplificados
 */
export function processWeatherData(rawData) {
    const currentConditions = rawData.currentConditions;
    const todayData = rawData.days[0];
    
    const processedData = {
        location: {
            name: rawData.resolvedAddress,
            address: rawData.address,
            resolvedAddress: rawData.resolvedAddress,
            latitude: rawData.latitude,
            longitude: rawData.longitude,
            timezone: rawData.timezone,
        },
        current: {
            // Temperaturas
            temp: currentConditions.temp,
            tempMax: todayData.tempmax,
            tempMin: todayData.tempmin,
            feelsLike: currentConditions.feelslike,
            
            // Condiciones
            conditions: currentConditions.conditions,
            description: todayData.description,
            icon: currentConditions.icon,
            
            // Viento
            humidity: currentConditions.humidity,
            windSpeed: currentConditions.windspeed,
            windDir: currentConditions.winddir,
            
            // Atmósfera
            pressure: currentConditions.pressure,
            cloudCover: currentConditions.cloudcover,
            visibility: currentConditions.visibility,
            
            // Sol y Luna
            uvIndex: currentConditions.uvindex,
            solarRadiation: currentConditions.solarradiation,
            solarEnergy: currentConditions.solarenergy,
            sunrise: todayData.sunrise,
            sunset: todayData.sunset,
            moonPhase: todayData.moonphase,
            
            // Precipitaciones
            precip: currentConditions.precip || 0,
            precipProb: todayData.precipprob || 0,
            precipCover: todayData.precipcover || 0,
            snow: currentConditions.snow || 0,
            snowDepth: currentConditions.snowdepth || 0,
            
            // Fecha y hora
            datetime: currentConditions.datetime,
        },
        forecast: rawData.days.slice(0, 7).map(day => ({
            date: day.datetime,
            tempMax: day.tempmax,
            tempMin: day.tempmin,
            conditions: day.conditions,
            icon: day.icon,
            description: day.description,
            precipProb: day.precipprob || 0,
            uvIndex: day.uvindex || 0,
        }))
    };
    
    return processedData;
}

/**
 * Convierte temperatura de Celsius a Fahrenheit
 * @param {number} celsius - Temperatura en Celsius
 * @returns {number} - Temperatura en Fahrenheit
 */
export function celsiusToFahrenheit(celsius) {
    return (celsius * 9/5) + 32;
}

/**
 * Convierte temperatura de Fahrenheit a Celsius
 * @param {number} fahrenheit - Temperatura en Fahrenheit
 * @returns {number} - Temperatura en Celsius
 */
export function fahrenheitToCelsius(fahrenheit) {
    return (fahrenheit - 32) * 5/9;
}

/**
 * Formatea la temperatura según la unidad especificada
 * @param {number} temp - Temperatura en Celsius (por defecto de la API)
 * @param {string} unit - 'C' para Celsius o 'F' para Fahrenheit
 * @returns {string} - Temperatura formateada
 */
export function formatTemperature(temp, unit = 'C') {
    if (unit === 'F') {
        return Math.round(celsiusToFahrenheit(temp));
    }
    return Math.round(temp);
}

/**
 * Determina el tema de color basado en las condiciones meteorológicas
 * @param {string} icon - Código de icono de la API
 * @returns {string} - Nombre de la clase CSS para el tema
 */
export function getWeatherTheme(icon) {
    const themes = {
        'clear-day': 'clear-day',
        'clear-night': 'clear-night',
        'partly-cloudy-day': 'partly-cloudy-day',
        'partly-cloudy-night': 'partly-cloudy-night',
        'partially-cloudy-day': 'partly-cloudy-day',
        'partially-cloudy-night': 'partly-cloudy-night',
        'cloudy': 'cloudy',
        'overcast': 'cloudy',
        'rain': 'rain',
        'light-rain': 'rain',
        'heavy-rain': 'rain',
        'drizzle': 'rain',
        'showers': 'rain',
        'snow': 'snow',
        'light-snow': 'snow',
        'heavy-snow': 'snow',
        'snow-showers': 'snow',
        'blizzard': 'snow',
        'sleet': 'snow',
        'freezing-rain': 'snow',
        'freezing-drizzle': 'snow',
        'wind': 'wind',
        'windy': 'wind',
        'fog': 'fog',
        'mist': 'fog',
        'haze': 'fog',
        'thunderstorm': 'thunderstorm',
        'thunder': 'thunderstorm',
        'lightning': 'thunderstorm',
        'smoke': 'fog',
        'dust': 'fog',
        'sand': 'fog',
        'tornado': 'wind',
        'hurricane': 'thunderstorm',
        'hail': 'snow',
    };
    
    // Normalizar el icono
    const normalizedIcon = icon.toLowerCase().replace(/[\s_]/g, '-');
    
    // Buscar tema exacto
    if (themes[normalizedIcon]) {
        return themes[normalizedIcon];
    }
    
    // Búsqueda inteligente por palabras clave (orden importante)
    const iconLower = normalizedIcon;
    
    // Noche despejada (más específico primero)
    if ((iconLower.includes('clear') || iconLower.includes('fair')) && iconLower.includes('night')) {
        return 'clear-night';
    }
    
    // Noche parcialmente nublada
    if ((iconLower.includes('partly') || iconLower.includes('partial')) && iconLower.includes('night')) {
        return 'partly-cloudy-night';
    }
    
    // Día despejado
    if (iconLower.includes('clear') || iconLower.includes('sunny') || iconLower.includes('fair')) {
        return 'clear-day';
    }
    
    // Tormentas
    if (iconLower.includes('thunder') || iconLower.includes('storm') || iconLower.includes('lightning')) {
        return 'thunderstorm';
    }
    
    // Nieve y condiciones heladas
    if (iconLower.includes('snow') || iconLower.includes('blizzard') || iconLower.includes('flurr') || 
        iconLower.includes('sleet') || iconLower.includes('freezing') || iconLower.includes('ice')) {
        return 'snow';
    }
    
    // Lluvia
    if (iconLower.includes('rain') || iconLower.includes('drizzle') || iconLower.includes('shower') || 
        iconLower.includes('precip')) {
        return 'rain';
    }
    
    // Niebla y visibilidad reducida
    if (iconLower.includes('fog') || iconLower.includes('mist') || iconLower.includes('haze') || 
        iconLower.includes('smoke') || iconLower.includes('dust')) {
        return 'fog';
    }
    
    // Viento
    if (iconLower.includes('wind') || iconLower.includes('gust')) {
        return 'wind';
    }
    
    // Nublado
    if (iconLower.includes('cloud') || iconLower.includes('overcast')) {
        return 'cloudy';
    }
    
    return 'partly-cloudy-day';
}

/**
 * Sistema reestructurado de imágenes de fondo del clima
 * Prioriza coincidencias exactas, luego patrones específicos, luego generales
 * @param {string} icon - Código de icono del clima
 * @returns {string} - URL de imagen de Unsplash
 */
export function getWeatherBackgroundImage(icon) {
    // BANCO DE IMÁGENES COMPLETO Y OPTIMIZADO
    const weatherImages = {
        // === CIELO DESPEJADO ===
        'clear-day': 'https://images.unsplash.com/photo-1601297183305-6df142704ea2?q=80&w=1920&auto=format&fit=crop',
        'clear-night': 'https://images.unsplash.com/photo-1509773896068-7fd415d91e2e?q=80&w=1920&auto=format&fit=crop',
        'sunny': 'https://images.unsplash.com/photo-1601297183305-6df142704ea2?q=80&w=1920&auto=format&fit=crop',
        'fair-day': 'https://images.unsplash.com/photo-1601297183305-6df142704ea2?q=80&w=1920&auto=format&fit=crop',
        'fair-night': 'https://images.unsplash.com/photo-1509773896068-7fd415d91e2e?q=80&w=1920&auto=format&fit=crop',
        
        // === PARCIALMENTE NUBLADO ===
        'partly-cloudy-day': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop',
        'partly-cloudy-night': 'https://images.unsplash.com/photo-1532178910-7815d6919875?q=80&w=1920&auto=format&fit=crop',
        'partly-cloudy': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop', // Genérico (día)
        'partially-cloudy-day': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop',
        'partially-cloudy-night': 'https://images.unsplash.com/photo-1532178910-7815d6919875?q=80&w=1920&auto=format&fit=crop',
        'partially-cloudy': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop', // Genérico (día)
        'scattered-clouds-day': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop',
        'scattered-clouds-night': 'https://images.unsplash.com/photo-1532178910-7815d6919875?q=80&w=1920&auto=format&fit=crop',
        'scattered-clouds': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=80&w=1920&auto=format&fit=crop', // Genérico (día)
        
        // === NUBLADO ===
        'cloudy': 'https://images.unsplash.com/photo-1611928482473-7b27d24eab80?q=80&w=1920&auto=format&fit=crop',
        'cloudy-day': 'https://images.unsplash.com/photo-1611928482473-7b27d24eab80?q=80&w=1920&auto=format&fit=crop',
        'cloudy-night': 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?q=80&w=1920&auto=format&fit=crop',
        'overcast': 'https://images.unsplash.com/photo-1611928482473-7b27d24eab80?q=80&w=1920&auto=format&fit=crop',
        'overcast-day': 'https://images.unsplash.com/photo-1611928482473-7b27d24eab80?q=80&w=1920&auto=format&fit=crop',
        'overcast-night': 'https://images.unsplash.com/photo-1467810563316-b5476525c0f9?q=80&w=1920&auto=format&fit=crop',
        
        // === LLUVIA ===
        'rain': 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?q=80&w=1920&auto=format&fit=crop',
        'rain-day': 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?q=80&w=1920&auto=format&fit=crop',
        'rain-night': 'https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=1920&auto=format&fit=crop',
        'light-rain': 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=1920&auto=format&fit=crop',
        'light-rain-day': 'https://images.unsplash.com/photo-1515694346937-94d85e41e6f0?q=80&w=1920&auto=format&fit=crop',
        'light-rain-night': 'https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=1920&auto=format&fit=crop',
        'heavy-rain': 'https://images.unsplash.com/photo-1433863448220-78aaa064ff47?q=80&w=1920&auto=format&fit=crop',
        'heavy-rain-day': 'https://images.unsplash.com/photo-1433863448220-78aaa064ff47?q=80&w=1920&auto=format&fit=crop',
        'heavy-rain-night': 'https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=1920&auto=format&fit=crop',
        'showers': 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?q=80&w=1920&auto=format&fit=crop',
        'showers-day': 'https://images.unsplash.com/photo-1519692933481-e162a57d6721?q=80&w=1920&auto=format&fit=crop',
        'showers-night': 'https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=1920&auto=format&fit=crop',
        'drizzle': 'https://images.unsplash.com/photo-1556485689-33e55ab56127?q=80&w=1920&auto=format&fit=crop',
        'drizzle-day': 'https://images.unsplash.com/photo-1556485689-33e55ab56127?q=80&w=1920&auto=format&fit=crop',
        'drizzle-night': 'https://images.unsplash.com/photo-1438449805896-28a666819a20?q=80&w=1920&auto=format&fit=crop',
        
        // === NIEVE ===
        'snow': 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?q=80&w=1920&auto=format&fit=crop',
        'snow-day': 'https://images.unsplash.com/photo-1491002052546-bf38f186af56?q=80&w=1920&auto=format&fit=crop',
        'snow-night': 'https://images.unsplash.com/photo-1457269449834-928af64c684d?q=80&w=1920&auto=format&fit=crop',
        'light-snow': 'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?q=80&w=1920&auto=format&fit=crop',
        'light-snow-day': 'https://images.unsplash.com/photo-1483664852095-d6cc6870702d?q=80&w=1920&auto=format&fit=crop',
        'light-snow-night': 'https://images.unsplash.com/photo-1457269449834-928af64c684d?q=80&w=1920&auto=format&fit=crop',
        'heavy-snow': 'https://images.unsplash.com/photo-1547754980-3df97fed72a8?q=80&w=1920&auto=format&fit=crop',
        'heavy-snow-day': 'https://images.unsplash.com/photo-1547754980-3df97fed72a8?q=80&w=1920&auto=format&fit=crop',
        'heavy-snow-night': 'https://images.unsplash.com/photo-1457269449834-928af64c684d?q=80&w=1920&auto=format&fit=crop',
        'snow-showers': 'https://images.unsplash.com/photo-1547754980-3df97fed72a8?q=80&w=1920&auto=format&fit=crop',
        'blizzard': 'https://images.unsplash.com/photo-1477601263568-180e2c6d046e?q=80&w=1920&auto=format&fit=crop',
        
        // === TORMENTA ===
        'thunderstorm': 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?q=80&w=1920&auto=format&fit=crop',
        'thunderstorm-day': 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?q=80&w=1920&auto=format&fit=crop',
        'thunderstorm-night': 'https://images.unsplash.com/photo-1431036101494-66a36de47def?q=80&w=1920&auto=format&fit=crop',
        'thunder': 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?q=80&w=1920&auto=format&fit=crop',
        'lightning': 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?q=80&w=1920&auto=format&fit=crop',
        'storm': 'https://images.unsplash.com/photo-1605727216801-e27ce1d0cc28?q=80&w=1920&auto=format&fit=crop',
        
        // === AGUANIEVE Y HIELO ===
        'sleet': 'https://images.unsplash.com/photo-1564422167509-4f27ea4f3b2f?q=75&w=1920&auto=format&fit=crop',
        'freezing-rain': 'https://images.unsplash.com/photo-1564422167509-4f27ea4f3b2f?q=75&w=1920&auto=format&fit=crop',
        'freezing-drizzle': 'https://images.unsplash.com/photo-1564422167509-4f27ea4f3b2f?q=75&w=1920&auto=format&fit=crop',
        'ice': 'https://images.unsplash.com/photo-1564422167509-4f27ea4f3b2f?q=75&w=1920&auto=format&fit=crop',
        
        // === NIEBLA Y NEBLINA ===
        'fog': 'https://images.unsplash.com/photo-1487621167305-5d248087c724?q=80&w=1920&auto=format&fit=crop',
        'fog-day': 'https://images.unsplash.com/photo-1487621167305-5d248087c724?q=80&w=1920&auto=format&fit=crop',
        'fog-night': 'https://images.unsplash.com/photo-1446826035946-74ef7048c60e?q=80&w=1920&auto=format&fit=crop',
        'mist': 'https://images.unsplash.com/photo-1485236715568-ddc5ee6ca227?q=80&w=1920&auto=format&fit=crop',
        'haze': 'https://images.unsplash.com/photo-1500740516770-92bd004b996e?q=80&w=1920&auto=format&fit=crop',
        
        // === VIENTO ===
        'wind': 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=75&w=1920&auto=format&fit=crop',
        'windy': 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=75&w=1920&auto=format&fit=crop',
        'breezy': 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=75&w=1920&auto=format&fit=crop',
        
        // === CONDICIONES EXTREMAS ===
        'tornado': 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=75&w=1920&auto=format&fit=crop',
        'hurricane': 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=75&w=1920&auto=format&fit=crop',
        'hail': 'https://images.unsplash.com/photo-1527482797697-8795b05a13fe?q=75&w=1920&auto=format&fit=crop',
        
        // === POLVO Y HUMO ===
        'dust': 'https://images.unsplash.com/photo-1559827260-dc66d52bef19?q=75&w=1920&auto=format&fit=crop',
        'sand': 'https://images.unsplash.com/photo-1509316785289-025f5b846b35?q=75&w=1920&auto=format&fit=crop',
        'smoke': 'https://images.unsplash.com/photo-1532214338840-ab30cf10b6f4?q=75&w=1920&auto=format&fit=crop',
        
        // === IMAGEN POR DEFECTO ===
        'default': 'https://images.unsplash.com/photo-1534088568595-a066f410bcda?q=75&w=1920&auto=format&fit=crop',
    };

    // Normalizar entrada
    if (!icon || typeof icon !== 'string') {
        return weatherImages['default'];
    }
    
    const normalized = icon.toLowerCase().trim().replace(/[\s_]/g, '-');
    
    // Coincidencia exacta (PRIORITARIO)
    if (weatherImages[normalized]) {
        return weatherImages[normalized];
    }
    
    // Detectar si es de noche
    const isNight = normalized.includes('night');
    
    // PASO 4: Sistema de coincidencia por patrones (DE MÁS ESPECÍFICO A MÁS GENERAL)
    const patterns = [
        // Parcialmente nublado (MUY ESPECÍFICO)
        {
            keywords: ['partly', 'partial', 'scattered'],
            requiredSecondary: ['cloud', 'cloudy', 'clouds'],
            dayImage: weatherImages['partly-cloudy-day'],
            nightImage: weatherImages['partly-cloudy-night'],
            name: 'Parcialmente nublado'
        },
        
        // Tormenta (PRIORITARIO)
        {
            keywords: ['thunder', 'lightning', 'storm', 'tstorm'],
            dayImage: weatherImages['thunderstorm'],
            nightImage: weatherImages['thunderstorm-night'],
            name: 'Tormenta'
        },
        
        // Nieve (ANTES QUE LLUVIA)
        {
            keywords: ['snow', 'blizzard', 'flurr'],
            dayImage: weatherImages['snow'],
            nightImage: weatherImages['snow-night'],
            name: 'Nieve'
        },
        
        // Aguanieve (ESPECÍFICO)
        {
            keywords: ['sleet', 'freezing', 'ice', 'icy'],
            dayImage: weatherImages['sleet'],
            nightImage: weatherImages['sleet'],
            name: 'Aguanieve/Hielo'
        },
        
        // Lluvia
        {
            keywords: ['rain', 'shower', 'drizzle', 'precip', 'precipitation'],
            dayImage: weatherImages['rain'],
            nightImage: weatherImages['rain-night'],
            name: 'Lluvia'
        },
        
        // Niebla
        {
            keywords: ['fog', 'mist', 'haze', 'foggy', 'misty'],
            dayImage: weatherImages['fog'],
            nightImage: weatherImages['fog-night'],
            name: 'Niebla'
        },
        
        // Viento
        {
            keywords: ['wind', 'windy', 'gust', 'breezy', 'blustery'],
            dayImage: weatherImages['wind'],
            nightImage: weatherImages['wind'],
            name: 'Viento'
        },
        
        // Despejado (ESPECÍFICO)
        {
            keywords: ['clear', 'sunny', 'fair'],
            excludeKeywords: ['cloud', 'cloudy', 'clouds'],
            dayImage: weatherImages['clear-day'],
            nightImage: weatherImages['clear-night'],
            name: 'Despejado'
        },
        
        // Nublado (GENERAL - AL FINAL)
        {
            keywords: ['cloud', 'cloudy', 'clouds', 'overcast'],
            dayImage: weatherImages['cloudy'],
            nightImage: weatherImages['cloudy-night'],
            name: 'Nublado'
        },
    ];
    
    // Buscar coincidencia en patrones
    for (const pattern of patterns) {
        const hasKeyword = pattern.keywords.some(kw => normalized.includes(kw));
        
        if (!hasKeyword) continue;
        
        // Verificar keywords de exclusión (si existen)
        if (pattern.excludeKeywords) {
            const hasExcluded = pattern.excludeKeywords.some(kw => normalized.includes(kw));
            if (hasExcluded) continue;
        }
        
        // Verificar keywords secundarias requeridas (si existen)
        if (pattern.requiredSecondary) {
            const hasSecondary = pattern.requiredSecondary.some(kw => normalized.includes(kw));
            if (!hasSecondary) continue;
        }
        
        // Coincidencia encontrada
        return isNight ? pattern.nightImage : pattern.dayImage;
    }
    
    // No se encontró coincidencia - usar imagen por defecto
    return weatherImages['default'];
}

/**
 * Obtiene la clase de icono con sistema híbrido Weather Icons + Font Awesome
 * @param {string} icon - Código de icono de la API
 * @returns {object} - {iconClass: string, library: 'wi'|'fa'} 
 */
export function getWeatherIconClass(icon) {
    // Weather Icons como primario (iconos especializados meteorológicos)
    const wiIconMap = {
        // Despejado
        'clear-day': 'wi-day-sunny',
        'clear-night': 'wi-night-clear',
        
        // Parcialmente nublado
        'partly-cloudy-day': 'wi-day-cloudy',
        'partly-cloudy-night': 'wi-night-alt-cloudy',
        'partially-cloudy-day': 'wi-day-cloudy',
        'partially-cloudy-night': 'wi-night-alt-cloudy',
        
        // Nublado
        'cloudy': 'wi-cloudy',
        'overcast': 'wi-cloudy',
        
        // Lluvia
        'rain': 'wi-rain',
        'light-rain': 'wi-showers',
        'heavy-rain': 'wi-rain',
        'drizzle': 'wi-sprinkle',
        'showers': 'wi-showers',
        
        // Nieve
        'snow': 'wi-snow',
        'light-snow': 'wi-snow',
        'heavy-snow': 'wi-snow',
        'snow-showers': 'wi-snow',
        'blizzard': 'wi-snow-wind',
        
        // Mixtas
        'sleet': 'wi-sleet',
        'freezing-rain': 'wi-sleet',
        'freezing-drizzle': 'wi-sleet',
        'hail': 'wi-hail',
        
        // Tormenta
        'thunderstorm': 'wi-thunderstorm',
        'thunder': 'wi-thunderstorm',
        'lightning': 'wi-lightning',
        
        // Viento
        'wind': 'wi-strong-wind',
        'windy': 'wi-strong-wind',
        
        // Niebla
        'fog': 'wi-fog',
        'mist': 'wi-fog',
        'haze': 'wi-day-haze',
        
        // Otros especializados
        'smoke': 'wi-smoke',
        'dust': 'wi-dust',
        'sand': 'wi-sandstorm',
        'tornado': 'wi-tornado',
        'hurricane': 'wi-hurricane',
        'sprinkle': 'wi-sprinkle',
        'snow-wind': 'wi-snow-wind',
    };
    
    // Font Awesome como respaldo (solo si weather-icons no tiene el icono)
    const faIconMap = {
        // Respaldo genérico si weather-icons falla
        'hot': 'fa-temperature-high',
        'cold': 'fa-temperature-low',
    };
    
    // Normalizar el icono
    const normalizedIcon = icon.toLowerCase().replace(/[\s_]/g, '-');
    
    // Primero intentar Weather Icons (prioridad)
    if (wiIconMap[normalizedIcon]) {
        return { iconClass: wiIconMap[normalizedIcon], library: 'wi' };
    }
    
    // Buscar en Font Awesome como respaldo
    if (faIconMap[normalizedIcon]) {
        return { iconClass: faIconMap[normalizedIcon], library: 'fa' };
    }
    
    // Búsqueda inteligente
    const iconLower = normalizedIcon;
    
    // Noche despejada/clara
    if ((iconLower.includes('clear') || iconLower.includes('sunny')) && iconLower.includes('night')) {
        return { iconClass: 'wi-night-clear', library: 'wi' };
    }
    
    // Día despejado
    if (iconLower.includes('clear') || iconLower.includes('sunny')) {
        return { iconClass: 'wi-day-sunny', library: 'wi' };
    }
    
    // Parcialmente nublado noche
    if (iconLower.includes('partly') && iconLower.includes('night')) {
        return { iconClass: 'wi-night-alt-cloudy', library: 'wi' };
    }
    
    // Parcialmente nublado día
    if (iconLower.includes('partly')) {
        return { iconClass: 'wi-day-cloudy', library: 'wi' };
    }
    
    // Tormenta
    if (iconLower.includes('thunder') || iconLower.includes('storm')) {
        return { iconClass: 'wi-thunderstorm', library: 'wi' };
    }
    
    // Nieve con viento
    if (iconLower.includes('snow') && (iconLower.includes('wind') || iconLower.includes('blow'))) {
        return { iconClass: 'wi-snow-wind', library: 'wi' };
    }
    
    // Nieve o blizzard
    if (iconLower.includes('snow') || iconLower.includes('blizzard')) {
        return { iconClass: 'wi-snow', library: 'wi' };
    }
    
    // Aguanieve/hielo
    if (iconLower.includes('sleet') || iconLower.includes('freezing') || iconLower.includes('ice')) {
        return { iconClass: 'wi-sleet', library: 'wi' };
    }
    
    // Granizo
    if (iconLower.includes('hail')) {
        return { iconClass: 'wi-hail', library: 'wi' };
    }
    
    // Llovizna
    if (iconLower.includes('drizzle') || iconLower.includes('sprinkle')) {
        return { iconClass: 'wi-sprinkle', library: 'wi' };
    }
    
    // Lluvia
    if (iconLower.includes('rain') || iconLower.includes('shower')) {
        return { iconClass: 'wi-rain', library: 'wi' };
    }
    
    // Niebla
    if (iconLower.includes('fog') || iconLower.includes('mist')) {
        return { iconClass: 'wi-fog', library: 'wi' };
    }
    
    // Viento
    if (iconLower.includes('wind')) {
        return { iconClass: 'wi-strong-wind', library: 'wi' };
    }
    
    // Tornado
    if (iconLower.includes('tornado')) {
        return { iconClass: 'wi-tornado', library: 'wi' };
    }
    
    // Huracán
    if (iconLower.includes('hurricane')) {
        return { iconClass: 'wi-hurricane', library: 'wi' };
    }
    
    // Polvo/Arena
    if (iconLower.includes('dust') || iconLower.includes('sand')) {
        return { iconClass: 'wi-dust', library: 'wi' };
    }
    
    // Nublado
    if (iconLower.includes('cloud')) {
        return { iconClass: 'wi-cloudy', library: 'wi' };
    }
    
    return { iconClass: 'wi-day-sunny', library: 'wi' };
}

/**
 * Obtiene el HTML del icono híbrido (Font Awesome + Weather Icons)
 * @param {string} icon - Código de icono de la API
 * @returns {string} - HTML del icono
 */
export function getWeatherIconHTML(icon) {
    const { iconClass, library } = getWeatherIconClass(icon);
    
    if (library === 'wi') {
        return `<i class="wi ${iconClass}"></i>`;
    } else {
        return `<i class="fas ${iconClass}"></i>`;
    }
}

/**
 * Formatea una fecha en formato legible en español
 * @param {string} dateString - Fecha en formato YYYY-MM-DD
 * @returns {string} - Fecha formateada
 */
export function formatDate(dateString) {
    const date = new Date(dateString);
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    const months = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
    
    return `${days[date.getDay()]} ${date.getDate()} ${months[date.getMonth()]}`;
}

/**
 * Obtiene el nombre del día de la semana
 * @param {string} dateString - Fecha en formato YYYY-MM-DD
 * @returns {string} - Nombre del día
 */
export function getDayName(dateString) {
    const date = new Date(dateString);
    const today = new Date();
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    if (date.toDateString() === today.toDateString()) {
        return 'Hoy';
    } else if (date.toDateString() === tomorrow.toDateString()) {
        return 'Mañana';
    }
    
    const days = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    return days[date.getDay()];
}

/**
 * Traduce las condiciones meteorológicas al español
 * @param {string} condition - Condición en inglés
 * @returns {string} - Condición en español
 */
export function translateCondition(condition) {
    if (!condition) return '';
    
    const translations = {
        // ===== CONDICIONES METEOROLÓGICAS PRINCIPALES =====
        'Clear': 'Despejado',
        'Clear sky': 'Cielo despejado',
        'Partially cloudy': 'Parcialmente nublado',
        'Partly cloudy': 'Parcialmente nublado',
        'Cloudy': 'Nublado',
        'Overcast': 'Muy nublado',
        'Overcast skies': 'Cielos muy nublados',
        
        // ===== LLUVIA =====
        'Rain': 'Lluvia',
        'Rainy': 'Lluvioso',
        'Raining': 'Lloviendo',
        'Rain, Partially cloudy': 'Lluvia, parcialmente nublado',
        'Rain, Overcast': 'Lluvia, muy nublado',
        'Rain, Partly cloudy': 'Lluvia, parcialmente nublado',
        'Heavy rain': 'Lluvia intensa',
        'Light rain': 'Lluvia ligera',
        'Moderate rain': 'Lluvia moderada',
        'Drizzle': 'Llovizna',
        'Light drizzle': 'Llovizna ligera',
        'Freezing rain': 'Lluvia helada',
        'Freezing drizzle': 'Llovizna helada',
        'Showers': 'Chubascos',
        'Light showers': 'Chubascos ligeros',
        'Heavy showers': 'Chubascos intensos',
        'Scattered showers': 'Chubascos dispersos',
        'Isolated showers': 'Chubascos aislados',
        
        // ===== NIEVE =====
        'Snow': 'Nieve',
        'Snowy': 'Nevado',
        'Snowing': 'Nevando',
        'Heavy snow': 'Nieve intensa',
        'Light snow': 'Nieve ligera',
        'Moderate snow': 'Nieve moderada',
        'Snow showers': 'Chubascos de nieve',
        'Blowing snow': 'Nieve con viento',
        'Drifting snow': 'Nieve a la deriva',
        'Blizzard': 'Ventisca',
        'Flurries': 'Ráfagas de nieve',
        'Snow flurries': 'Ráfagas de nieve',
        'Sleet': 'Aguanieve',
        'Ice': 'Hielo',
        'Icy': 'Helado',
        'Black ice': 'Hielo negro',
        'Frost': 'Escarcha',
        
        // ===== TORMENTAS =====
        'Thunderstorm': 'Tormenta eléctrica',
        'Thunderstorms': 'Tormentas eléctricas',
        'Severe thunderstorm': 'Tormenta eléctrica severa',
        'Thundershowers': 'Chubascos con truenos',
        'Thunder': 'Truenos',
        'Lightning': 'Relámpagos',
        'Storm': 'Tormenta',
        'Storms': 'Tormentas',
        'Tropical storm': 'Tormenta tropical',
        
        // ===== VIENTO =====
        'Wind': 'Viento',
        'Windy': 'Ventoso',
        'Strong winds': 'Vientos fuertes',
        'High winds': 'Vientos intensos',
        'Gusty': 'Ráfagas',
        'Breezy': 'Brisa',
        'Calm': 'Calmado',
        
        // ===== VISIBILIDAD =====
        'Fog': 'Niebla',
        'Foggy': 'Neblinoso',
        'Dense fog': 'Niebla densa',
        'Mist': 'Neblina',
        'Misty': 'Neblinoso',
        'Haze': 'Bruma',
        'Hazy': 'Brumoso',
        'Smoke': 'Humo',
        'Smoky': 'Con humo',
        'Dust': 'Polvo',
        'Dusty': 'Polvoriento',
        'Sand': 'Arena',
        'Sandstorm': 'Tormenta de arena',
        
        // ===== FENÓMENOS EXTREMOS =====
        'Tornado': 'Tornado',
        'Hurricane': 'Huracán',
        'Typhoon': 'Tifón',
        'Cyclone': 'Ciclón',
        'Waterspout': 'Tromba marina',
        
        // ===== CONDICIONES SOLARES =====
        'Sunny': 'Soleado',
        'Mostly sunny': 'Mayormente soleado',
        'Partly sunny': 'Parcialmente soleado',
        'Bright': 'Brillante',
        'Hot': 'Caluroso',
        'Warm': 'Cálido',
        'Cool': 'Fresco',
        'Cold': 'Frío',
        'Freezing': 'Helado',
        
        // ===== CONDICIONES DE NUBES =====
        'Mostly clear': 'Mayormente despejado',
        'Mostly cloudy': 'Mayormente nublado',
        'Scattered clouds': 'Nubes dispersas',
        'Few clouds': 'Pocas nubes',
        'Broken clouds': 'Nubes fragmentadas',
        'High clouds': 'Nubes altas',
        'Low clouds': 'Nubes bajas',
        
        // ===== FRASES TEMPORALES =====
        'throughout the day': 'durante todo el día',
        'all day': 'todo el día',
        'all day long': 'todo el día',
        'in the morning': 'por la mañana',
        'this morning': 'esta mañana',
        'in the afternoon': 'por la tarde',
        'this afternoon': 'esta tarde',
        'in the evening': 'por la noche',
        'this evening': 'esta noche',
        'at night': 'por la noche',
        'tonight': 'esta noche',
        'overnight': 'durante la noche',
        'before noon': 'antes del mediodía',
        'after noon': 'después del mediodía',
        'midday': 'mediodía',
        'midnight': 'medianoche',
        
        // ===== PALABRAS TEMPORALES =====
        'morning': 'mañana',
        'afternoon': 'tarde',
        'evening': 'noche',
        'night': 'noche',
        'dawn': 'amanecer',
        'dusk': 'anochecer',
        'sunrise': 'amanecer',
        'sunset': 'atardecer',
        
        // ===== VERBOS Y ACCIONES =====
        'becoming': 'convirtiéndose en',
        'clearing': 'despejándose',
        'clearing up': 'despejándose',
        'developing': 'desarrollándose',
        'building': 'formándose',
        'diminishing': 'disminuyendo',
        'weakening': 'debilitándose',
        'strengthening': 'fortaleciéndose',
        'increasing': 'aumentando',
        'decreasing': 'disminuyendo',
        'continuing': 'continuando',
        'persisting': 'persistiendo',
        'ending': 'terminando',
        'starting': 'comenzando',
        'beginning': 'iniciando',
        'moving': 'desplazándose',
        'approaching': 'acercándose',
        'departing': 'alejándose',
        
        // ===== ADVERBIOS TEMPORALES =====
        'later': 'más tarde',
        'earlier': 'más temprano',
        'early': 'temprano',
        'late': 'tarde',
        'soon': 'pronto',
        'shortly': 'en breve',
        'gradually': 'gradualmente',
        'slowly': 'lentamente',
        'quickly': 'rápidamente',
        'suddenly': 'repentinamente',
        
        // ===== PREPOSICIONES Y CONECTORES =====
        'through': 'durante',
        'throughout': 'durante todo',
        'until': 'hasta',
        'by': 'para',
        'from': 'desde',
        'to': 'hasta',
        'before': 'antes de',
        'after': 'después de',
        'during': 'durante',
        'around': 'alrededor de',
        
        // ===== PROBABILIDADES =====
        'possible': 'posible',
        'possibly': 'posiblemente',
        'likely': 'probable',
        'unlikely': 'poco probable',
        'probable': 'probable',
        'chance': 'posibilidad',
        'with a chance of': 'con posibilidad de',
        'chance of': 'posibilidad de',
        'risk of': 'riesgo de',
        'occasional': 'ocasional',
        'intermittent': 'intermitente',
        'isolated': 'aislado',
        'scattered': 'disperso',
        'widespread': 'extendido',
        
        // ===== INTENSIDADES =====
        'heavy': 'intenso',
        'light': 'ligero',
        'moderate': 'moderado',
        'severe': 'severo',
        'extreme': 'extremo',
        'mild': 'leve',
        'weak': 'débil',
        'strong': 'fuerte',
        
        // ===== TÉRMINOS GENERALES =====
        'conditions': 'condiciones',
        'weather': 'clima',
        'temperature': 'temperatura',
        'temperatures': 'temperaturas',
        'humidity': 'humedad',
        'precipitation': 'precipitación',
        'pressure': 'presión',
        'visibility': 'visibilidad',
        'skies': 'cielos',
        'sky': 'cielo',
        'clouds': 'nubes',
        'cloud': 'nube',
        'cover': 'cobertura',
        'coverage': 'cobertura',
        
        // ===== TÉRMINOS DE TIEMPO =====
        'day': 'día',
        'days': 'días',
        'today': 'hoy',
        'tomorrow': 'mañana',
        'yesterday': 'ayer',
        'week': 'semana',
        'weekend': 'fin de semana',
        'hour': 'hora',
        'hours': 'horas',
        
        // ===== CONECTORES COMUNES =====
        'and': 'y',
        'with': 'con',
        'or': 'o',
        'but': 'pero',
        'then': 'entonces',
        'the': 'el',
        'a': 'un',
        'an': 'un',
        'some': 'algo de',
    };
    
    // Buscar traducción exacta primero (case insensitive)
    const exactMatch = Object.keys(translations).find(
        key => key.toLowerCase() === condition.toLowerCase()
    );
    if (exactMatch) {
        return translations[exactMatch];
    }
    
    // Patrones comunes de frases en inglés que necesitan reestructuración gramatical
    const phrasePatterns = [
        // "Cloudy skies throughout the day" -> "Cielos nublados durante todo el día"
        {
            pattern: /(\w+)\s+skies\s+throughout\s+the\s+day/gi,
            replacer: (match, condition) => {
                const translatedCond = translations[condition.toLowerCase()] || condition;
                return `Cielos ${translatedCond}s durante todo el día`;
            }
        },
        // "Cloudy skies with rain in the afternoon" -> "Cielos nublados con lluvia por la tarde"
        {
            pattern: /(\w+)\s+skies\s+with\s+(\w+)\s+in\s+the\s+(\w+)/gi,
            replacer: (match, condition, weather, time) => {
                const translatedCond = translations[condition.toLowerCase()] || condition;
                const translatedWeather = translations[weather.toLowerCase()] || weather;
                const translatedTime = translations[time.toLowerCase()] || time;
                return `Cielos ${translatedCond}s con ${translatedWeather} por la ${translatedTime}`;
            }
        },
        // "Rain throughout the day" -> "Lluvia durante todo el día"
        {
            pattern: /(\w+)\s+throughout\s+the\s+day/gi,
            replacer: (match, condition) => {
                const translatedCond = translations[condition.toLowerCase()] || condition;
                return `${translatedCond.charAt(0).toUpperCase() + translatedCond.slice(1)} durante todo el día`;
            }
        },
        // "Becoming cloudy in the afternoon" -> "Volviéndose nublado por la tarde"
        {
            pattern: /becoming\s+(\w+)\s+in\s+the\s+(\w+)/gi,
            replacer: (match, condition, time) => {
                const translatedCond = translations[condition.toLowerCase()] || condition;
                const translatedTime = translations[time.toLowerCase()] || time;
                return `Volviéndose ${translatedCond} por la ${translatedTime}`;
            }
        },
        // "Cloudy skies" -> "Cielos nublados"
        {
            pattern: /(\w+)\s+skies/gi,
            replacer: (match, condition) => {
                const translatedCond = translations[condition.toLowerCase()] || condition;
                return `Cielos ${translatedCond}s`;
            }
        },
    ];
    
    // Aplicar patrones de frases completas primero
    let translatedCondition = condition;
    for (const {pattern, replacer} of phrasePatterns) {
        translatedCondition = translatedCondition.replace(pattern, replacer);
    }
    
    // Si ya se aplicó un patrón de frase completa, retornar
    if (translatedCondition !== condition) {
        // Limpiar posibles errores gramaticales
        translatedCondition = translatedCondition
            .replace(/nubladoss/gi, 'nublados')
            .replace(/despejadoss/gi, 'despejados')
            .replace(/lluviososs/gi, 'lluviosos');
        return translatedCondition;
    }
    
    // Si no hay patrón de frase completa, traducir palabra por palabra
    const sortedKeys = Object.keys(translations).sort((a, b) => b.length - a.length);
    
    for (const key of sortedKeys) {
        const escapedKey = key.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(`(^|\\s|,|\\.)${escapedKey}(?=\\s|,|\\.|$)`, 'gi');
        translatedCondition = translatedCondition.replace(regex, (match, prefix) => {
            return prefix + translations[key];
        });
    }
    
    return translatedCondition;
}

/**
 * Formatea la dirección del viento en grados a puntos cardinales
 * @param {number} degrees - Dirección del viento en grados (0-360)
 * @returns {string} - Punto cardinal en español
 */
export function getWindDirection(degrees) {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSO', 'SO', 'OSO', 'O', 'ONO', 'NO', 'NNO'];
    const index = Math.round(degrees / 22.5) % 16;
    const directionNames = {
        'N': 'Norte', 'NNE': 'Nor-noreste', 'NE': 'Noreste', 'ENE': 'Este-noreste',
        'E': 'Este', 'ESE': 'Este-sureste', 'SE': 'Sureste', 'SSE': 'Sur-sureste',
        'S': 'Sur', 'SSO': 'Sur-suroeste', 'SO': 'Suroeste', 'OSO': 'Oeste-suroeste',
        'O': 'Oeste', 'ONO': 'Oeste-noroeste', 'NO': 'Noroeste', 'NNO': 'Nor-noroeste'
    };
    return directionNames[directions[index]];
}

/**
 * Obtiene descripción del índice UV
 * @param {number} uvIndex - Índice UV
 * @returns {Object} - Descripción y color
 */
export function getUVDescription(uvIndex) {
    if (uvIndex <= 2) return { text: 'Bajo', color: 'text-green-400' };
    if (uvIndex <= 5) return { text: 'Moderado', color: 'text-yellow-400' };
    if (uvIndex <= 7) return { text: 'Alto', color: 'text-orange-400' };
    if (uvIndex <= 10) return { text: 'Muy Alto', color: 'text-red-400' };
    return { text: 'Extremo', color: 'text-purple-400' };
}

/**
 * Obtiene descripción de la fase lunar con iconos de weather-icons
 * @param {number} moonPhase - Fase lunar (0-1)
 * @returns {Object} - Clase de icono y descripción
 */
export function getMoonPhaseDescription(moonPhase) {
    // Weather Icons tiene iconos específicos de fases lunares - mejores que Font Awesome
    if (moonPhase === 0 || moonPhase === 1) return { iconClass: 'wi-moon-new', text: 'Luna Nueva', library: 'wi' };
    if (moonPhase < 0.25) return { iconClass: 'wi-moon-waxing-crescent-3', text: 'Luna Creciente', library: 'wi' };
    if (moonPhase === 0.25) return { iconClass: 'wi-moon-first-quarter', text: 'Cuarto Creciente', library: 'wi' };
    if (moonPhase < 0.5) return { iconClass: 'wi-moon-waxing-gibbous-3', text: 'Gibosa Creciente', library: 'wi' };
    if (moonPhase === 0.5) return { iconClass: 'wi-moon-full', text: 'Luna Llena', library: 'wi' };
    if (moonPhase < 0.75) return { iconClass: 'wi-moon-waning-gibbous-3', text: 'Gibosa Menguante', library: 'wi' };
    if (moonPhase === 0.75) return { iconClass: 'wi-moon-third-quarter', text: 'Cuarto Menguante', library: 'wi' };
    return { iconClass: 'wi-moon-waning-crescent-3', text: 'Luna Menguante', library: 'wi' };
}

/**
 * Formatea la presión atmosférica
 * @param {number} pressure - Presión en mbar
 * @returns {string} - Presión formateada
 */
export function formatPressure(pressure) {
    return `${Math.round(pressure)} mbar`;
}
