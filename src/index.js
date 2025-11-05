import { getWeatherData } from './weather-api.js';
import { 
    processWeatherData, 
    formatTemperature, 
    getWeatherTheme,
    getWeatherBackgroundImage,
    getWeatherIconHTML,
    getWeatherIconClass,
    getDayName, 
    formatDate, 
    translateCondition,
    getWindDirection,
    getUVDescription,
    getMoonPhaseDescription,
    formatPressure
} from './data-processor.js';
import './styles.css';

// Estado de la aplicación
let currentWeatherData = null;
let currentUnit = 'C'; // 'C' para Celsius, 'F' para Fahrenheit

// Elementos del DOM
const weatherForm = document.getElementById('weather-form');
const weatherFormCompact = document.getElementById('weather-form-compact');
const locationInput = document.getElementById('location-input');
const locationInputCompact = document.getElementById('location-input-compact');
const loadingElement = document.getElementById('loading');
const errorElement = document.getElementById('error');
const weatherDisplay = document.getElementById('weather-display');
const tempToggle = document.getElementById('temp-toggle');
const heroFull = document.getElementById('hero-full');
const heroCompact = document.getElementById('hero-compact');

// Elementos de datos del clima
const locationNameElement = document.getElementById('location-name');
const temperatureElement = document.getElementById('temperature');
const tempUnitElement = document.getElementById('temp-unit');
const conditionsElement = document.getElementById('conditions');
const weatherIconElement = document.getElementById('weather-icon');
const windElement = document.getElementById('wind');
const humidityElement = document.getElementById('humidity');
const feelsLikeElement = document.getElementById('feels-like');
const cloudCoverElement = document.getElementById('cloud-cover');

/**
 * Muestra el indicador de carga
 */
function showLoading() {
    loadingElement.classList.remove('hidden');
    weatherDisplay.classList.add('hidden');
    errorElement.classList.add('hidden');
}

/**
 * Oculta el indicador de carga
 */
function hideLoading() {
    loadingElement.classList.add('hidden');
}

/**
 * Muestra un mensaje de error
 * @param {string} message - Mensaje de error a mostrar
 */
function showError(message) {
    const errorText = errorElement.querySelector('p') || errorElement;
    errorText.textContent = message;
    errorElement.classList.remove('hidden');
    weatherDisplay.classList.add('hidden');
    hideLoading();
}

/**
 * Muestra el pronóstico de 7 días
 * @param {Array} forecastData - Array con datos de pronóstico
 */
function displayForecast(forecastData) {
    const forecastContainer = document.getElementById('forecast-days');
    if (!forecastContainer) return;
    
    forecastContainer.innerHTML = '';
    
    forecastData.forEach((day, index) => {
        const dayName = index === 0 ? 'Hoy' : getDayName(day.date);
        const { iconClass, library } = getWeatherIconClass(day.icon);
        const tempMax = formatTemperature(day.tempMax, currentUnit);
        const tempMin = formatTemperature(day.tempMin, currentUnit);
        
        const translatedCondition = translateCondition(day.conditions);
        
        const iconLibraryClass = library === 'wi' ? 'wi' : 'fas';
        
        const dayCard = document.createElement('div');
        dayCard.className = 'bg-white/10 backdrop-blur-2xl rounded-2xl p-3 shadow-xl border border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 text-center';
        dayCard.innerHTML = `
            <p class="text-white/90 font-semibold text-xs mb-2 drop-shadow-md">${dayName}</p>
            <div class="text-4xl mb-2 drop-shadow-lg"><i class="${iconLibraryClass} ${iconClass}"></i></div>
            <div class="text-white">
                <p class="text-base font-bold drop-shadow-md">${tempMax}°</p>
                <p class="text-xs text-white/70 drop-shadow-sm">${tempMin}°</p>
            </div>
            <p class="text-white/60 text-xs mt-1 truncate drop-shadow-sm">${translatedCondition}</p>
        `;
        
        forecastContainer.appendChild(dayCard);
    });
}

/**
 * Muestra los datos del clima en la interfaz
 * @param {Object} weatherData - Datos procesados del clima
 */
function displayWeatherData(weatherData) {
    if (!weatherData || !weatherData.current) {
        showError('No se pudieron procesar los datos del clima');
        return;
    }
    
    currentWeatherData = weatherData;
    
    // Actualizar nombre de ubicación
    locationNameElement.textContent = weatherData.location.name;
    
    // Mostrar coordenadas (latitud y longitud)
    const coordsElement = document.getElementById('location-coords');
    if (coordsElement && weatherData.location.latitude && weatherData.location.longitude) {
        coordsElement.textContent = `📍 Lat: ${weatherData.location.latitude.toFixed(4)}° | Lon: ${weatherData.location.longitude.toFixed(4)}°`;
    }
    
    // Mostrar fecha actual
    const dateElement = document.getElementById('current-date');
    if (dateElement) {
        const now = new Date();
        dateElement.textContent = now.toLocaleDateString('es-ES', { 
            weekday: 'long', 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
    }
    
    // Actualizar temperatura
    updateTemperatureDisplay();
    
    // Actualizar condiciones (traducidas al español)
    conditionsElement.textContent = translateCondition(weatherData.current.conditions);
    
    // Actualizar icono del clima con weather-icons
    const iconHTML = getWeatherIconHTML(weatherData.current.icon);
    if (weatherIconElement) {
        weatherIconElement.innerHTML = iconHTML;
    }
    
    // Actualizar detalles básicos
    windElement.textContent = `${Math.round(weatherData.current.windSpeed)} km/h`;
    humidityElement.textContent = `${Math.round(weatherData.current.humidity)}%`;
    cloudCoverElement.textContent = `${Math.round(weatherData.current.cloudCover)}%`;
    
    // Dirección del viento
    const windDirElement = document.getElementById('wind-dir');
    if (windDirElement && weatherData.current.windDir) {
        windDirElement.textContent = getWindDirection(weatherData.current.windDir);
    }
    
    // Actualizar visibilidad
    const visibilityElement = document.getElementById('visibility');
    if (visibilityElement && weatherData.current.visibility) {
        visibilityElement.textContent = `${Math.round(weatherData.current.visibility)} km`;
    }
    
    // Actualizar presión
    const pressureElement = document.getElementById('pressure');
    if (pressureElement && weatherData.current.pressure) {
        pressureElement.textContent = formatPressure(weatherData.current.pressure);
    }
    
    // Actualizar índice UV
    const uvIndexElement = document.getElementById('uv-index');
    const uvDescElement = document.getElementById('uv-desc');
    if (uvIndexElement && weatherData.current.uvIndex !== undefined) {
        const uvInfo = getUVDescription(weatherData.current.uvIndex);
        uvIndexElement.textContent = Math.round(weatherData.current.uvIndex);
        if (uvDescElement) {
            uvDescElement.textContent = uvInfo.text;
            uvDescElement.className = `text-xs mt-1 ${uvInfo.color}`;
        }
    }
    
    // Actualizar precipitación
    const precipElement = document.getElementById('precipitation');
    const precipProbElement = document.getElementById('precip-prob');
    if (precipElement && weatherData.current.precip !== undefined) {
        precipElement.textContent = `${weatherData.current.precip.toFixed(1)} mm`;
        if (precipProbElement && weatherData.current.precipProb !== undefined) {
            precipProbElement.textContent = `Probabilidad: ${Math.round(weatherData.current.precipProb)}%`;
        }
    }
    
    // Actualizar fase lunar
    const moonEmojiElement = document.getElementById('moon-emoji');
    const moonPhaseElement = document.getElementById('moon-phase');
    if (moonEmojiElement && moonPhaseElement && weatherData.current.moonPhase !== undefined) {
        const moonInfo = getMoonPhaseDescription(weatherData.current.moonPhase);
        moonEmojiElement.className = `wi ${moonInfo.iconClass} text-5xl mb-3 group-hover:scale-110 transition-transform duration-300`;
        moonPhaseElement.textContent = moonInfo.text;
    }
    
    // Actualizar amanecer y atardecer
    const sunriseElement = document.getElementById('sunrise');
    const sunsetElement = document.getElementById('sunset');
    if (sunriseElement && weatherData.current.sunrise) {
        sunriseElement.textContent = weatherData.current.sunrise;
    }
    if (sunsetElement && weatherData.current.sunset) {
        sunsetElement.textContent = weatherData.current.sunset;
    }
    
    // Actualizar radiación solar
    const solarRadiationElement = document.getElementById('solar-radiation');
    if (solarRadiationElement && weatherData.current.solarRadiation !== undefined) {
        solarRadiationElement.textContent = `${Math.round(weatherData.current.solarRadiation)} W/m²`;
    }
    
    // Actualizar energía solar
    const solarEnergyElement = document.getElementById('solar-energy');
    if (solarEnergyElement && weatherData.current.solarEnergy !== undefined) {
        solarEnergyElement.textContent = `${weatherData.current.solarEnergy.toFixed(1)} MJ/m²`;
    }
    
    // Actualizar sensación térmica
    const feelsLikeTemp = formatTemperature(weatherData.current.feelsLike, currentUnit);
    feelsLikeElement.textContent = `${feelsLikeTemp}°${currentUnit}`;
    
    // Aplicar tema según el clima
    const theme = getWeatherTheme(weatherData.current.icon);
    const backgroundImage = getWeatherBackgroundImage(weatherData.current.icon);
    
    const bgOverlay = document.getElementById('bg-overlay');
    if (bgOverlay) {
        bgOverlay.className = `fixed inset-0 transition-all duration-1000 theme-${theme}`;
        bgOverlay.style.backgroundImage = `url('${backgroundImage}')`;
        bgOverlay.style.backgroundSize = 'cover';
        bgOverlay.style.backgroundPosition = 'center';
        bgOverlay.style.backgroundRepeat = 'no-repeat';
    }
    
    // Aplicar tema al body para cambiar colores del search bar y mantener transparencias
    document.body.className = `min-h-screen transition-all duration-1000 ease-in-out theme-${theme} weather-loaded`;
    
    // Mostrar pronóstico de 7 días
    displayForecast(weatherData.forecast);
    
    // Ocultar hero completo y mostrar versión compacta
    if (heroFull) heroFull.classList.add('hidden');
    if (heroCompact) heroCompact.classList.remove('hidden');
    
    // Limpiar ambos inputs
    if (locationInput) locationInput.value = '';
    if (locationInputCompact) locationInputCompact.value = '';
    
    // Mostrar la sección del clima
    weatherDisplay.classList.remove('hidden');
    hideLoading();
}

/**
 * Actualiza la visualización de la temperatura según la unidad actual
 */
function updateTemperatureDisplay() {
    if (!currentWeatherData) return;
    
    const temp = formatTemperature(currentWeatherData.current.temp, currentUnit);
    temperatureElement.textContent = temp;
    tempUnitElement.textContent = `°${currentUnit}`;
    
    const feelsLikeTemp = formatTemperature(currentWeatherData.current.feelsLike, currentUnit);
    feelsLikeElement.textContent = `${feelsLikeTemp}°${currentUnit}`;
    
    // Actualizar estilos del toggle
    const celsiusSpan = tempToggle.querySelector('.celsius');
    const fahrenheitSpan = tempToggle.querySelector('.fahrenheit');
    
    if (currentUnit === 'C') {
        celsiusSpan.classList.add('active');
        fahrenheitSpan.classList.remove('active');
    } else {
        celsiusSpan.classList.remove('active');
        fahrenheitSpan.classList.add('active');
    }
}

/**
 * Maneja el envío del formulario
 * @param {Event} event - Evento de envío del formulario
 */
async function handleFormSubmit(e) {
    e.preventDefault();
    
    // Obtener el valor del input activo (full o compact)
    const location = (locationInput.value || locationInputCompact.value).trim();
    
    // Validar entrada
    if (!location) {
        showError('Por favor, ingresa una ubicación');
        return;
    }
    
    if (location.length < 2) {
        showError('La ubicación debe tener al menos 2 caracteres');
        return;
    }
    
    showLoading();
    
    try {
        // Obtener datos de la API
        const rawData = await getWeatherData(location);
        
        // Validar respuesta de la API
        if (!rawData || !rawData.currentConditions) {
            throw new Error('No se encontraron datos para esta ubicación');
        }
        
        // Procesar los datos
        const processedData = processWeatherData(rawData);
        
        // Mostrar los datos
        displayWeatherData(processedData);
        
    } catch (error) {
        const errorMessage = error.message || 'Error al obtener los datos del clima';
        
        // Mensajes de error más específicos
        if (errorMessage.includes('404') || errorMessage.includes('not found')) {
            showError('No se encontró la ciudad. Por favor, verifica el nombre e intenta de nuevo.');
        } else if (errorMessage.includes('network') || errorMessage.includes('fetch')) {
            showError('Error de conexión. Por favor, verifica tu conexión a internet.');
        } else {
            showError(errorMessage);
        }
    }
}

/**
 * Actualiza las temperaturas del pronóstico al cambiar de unidad
 */
function updateForecastTemperatures() {
    if (!currentWeatherData || !currentWeatherData.forecast) return;
    
    const forecastContainer = document.getElementById('forecast-days');
    if (!forecastContainer) return;
    
    const cards = forecastContainer.children;
    currentWeatherData.forecast.forEach((day, index) => {
        if (cards[index]) {
            const tempMax = formatTemperature(day.tempMax, currentUnit);
            const tempMin = formatTemperature(day.tempMin, currentUnit);
            const tempElements = cards[index].querySelectorAll('.text-white > p');
            if (tempElements.length >= 2) {
                tempElements[0].textContent = `${tempMax}°`;
                tempElements[1].textContent = `${tempMin}°`;
            }
        }
    });
}

/**
 * Alterna entre Celsius y Fahrenheit
 */
function toggleTemperatureUnit() {
    currentUnit = currentUnit === 'C' ? 'F' : 'C';
    updateTemperatureDisplay();
    updateForecastTemperatures();
}

// Event Listeners
weatherForm.addEventListener('submit', handleFormSubmit);
if (weatherFormCompact) {
    weatherFormCompact.addEventListener('submit', handleFormSubmit);
}
tempToggle.addEventListener('click', toggleTemperatureUnit);

// Optimize scroll performance
let ticking = false;
window.addEventListener('scroll', () => {
    if (!ticking) {
        window.requestAnimationFrame(() => {
            // Smooth scroll optimizations
            ticking = false;
        });
        ticking = true;
    }
}, { passive: true });

// Preload critical images
const preloadImage = (url) => {
    const img = new Image();
    img.src = url;
};

// Preload default background
preloadImage('https://images.unsplash.com/photo-1601297183305-6df142704ea2?q=75&w=1920&auto=format&fit=crop');
