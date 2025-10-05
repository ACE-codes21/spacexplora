// Main Application Controller
let currentSimulation = null;
let isPlaying = true;
let simulationSpeed = 1;
let simulationScale = 1;

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    initHeroScene();
    setupEventListeners();
    createStarfield();
    initDefaultSimulation();
});

// Hero Scene with animated starfield
function initHeroScene() {
    const container = document.getElementById('hero-canvas');
    if (!container) return;
    
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, container.clientWidth / container.clientHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    
    renderer.setSize(container.clientWidth, container.clientHeight);
    container.appendChild(renderer.domElement);
    
    // Create particle system for stars
    const starsGeometry = new THREE.BufferGeometry();
    const starsMaterial = new THREE.PointsMaterial({
        color: 0xffffff,
        size: 2,
        transparent: true,
        opacity: 0.8
    });
    
    const starsVertices = [];
    for (let i = 0; i < 10000; i++) {
        const x = (Math.random() - 0.5) * 2000;
        const y = (Math.random() - 0.5) * 2000;
        const z = (Math.random() - 0.5) * 2000;
        starsVertices.push(x, y, z);
    }
    
    starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
    const starField = new THREE.Points(starsGeometry, starsMaterial);
    scene.add(starField);
    
    // Add nebula effect
    const nebulaGeometry = new THREE.SphereGeometry(100, 32, 32);
    const nebulaMaterial = new THREE.MeshBasicMaterial({
        color: 0x4a9eff,
        transparent: true,
        opacity: 0.1,
        wireframe: true
    });
    const nebula = new THREE.Mesh(nebulaGeometry, nebulaMaterial);
    scene.add(nebula);
    
    camera.position.z = 50;
    
    function animate() {
        requestAnimationFrame(animate);
        starField.rotation.y += 0.0002;
        starField.rotation.x += 0.0001;
        nebula.rotation.y -= 0.001;
        nebula.rotation.x += 0.0005;
        renderer.render(scene, camera);
    }
    
    animate();
    
    // Handle window resize
    window.addEventListener('resize', () => {
        if (container.clientWidth > 0) {
            camera.aspect = container.clientWidth / container.clientHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.clientWidth, container.clientHeight);
        }
    });
}

// Create background starfield
function createStarfield() {
    const container = document.body;
    for (let i = 0; i < 50; i++) {
        const star = document.createElement('div');
        star.className = 'particle';
        star.style.width = Math.random() * 3 + 'px';
        star.style.height = star.style.width;
        star.style.left = Math.random() * 100 + '%';
        star.style.top = Math.random() * 100 + '%';
        star.style.animationDelay = Math.random() * 10 + 's';
        star.style.animationDuration = (Math.random() * 20 + 10) + 's';
        container.appendChild(star);
    }
}

// Setup event listeners
function setupEventListeners() {
    // Category cards
    const categoryCards = document.querySelectorAll('.category-card');
    categoryCards.forEach(card => {
        card.addEventListener('click', () => {
            const simType = card.getAttribute('data-simulation');
            loadSimulation(simType);
            document.getElementById('simulation-viewer').scrollIntoView({ behavior: 'smooth' });
            
            // Show data display
            const dataDisplay = document.getElementById('data-display');
            if (dataDisplay) {
                dataDisplay.classList.add('active');
            }
        });
    });
    
    // Control buttons
    const playPauseBtn = document.getElementById('play-pause');
    const resetBtn = document.getElementById('reset');
    const fullscreenBtn = document.getElementById('fullscreen');
    
    if (playPauseBtn) {
        playPauseBtn.addEventListener('click', togglePlayPause);
    }
    
    if (resetBtn) {
        resetBtn.addEventListener('click', resetSimulation);
    }
    
    if (fullscreenBtn) {
        fullscreenBtn.addEventListener('click', toggleFullscreen);
    }
    
    // Speed and scale sliders
    const speedSlider = document.getElementById('speed-slider');
    const scaleSlider = document.getElementById('scale-slider');
    
    if (speedSlider) {
        speedSlider.addEventListener('input', (e) => {
            simulationSpeed = parseFloat(e.target.value) / 50;
            if (currentSimulation && currentSimulation.setSpeed) {
                currentSimulation.setSpeed(simulationSpeed);
            }
            // Update data display
            const speedDisplay = document.getElementById('speed-display');
            if (speedDisplay) {
                speedDisplay.textContent = simulationSpeed.toFixed(1) + 'x';
            }
        });
    }
    
    if (scaleSlider) {
        scaleSlider.addEventListener('input', (e) => {
            simulationScale = parseFloat(e.target.value) / 50;
            if (currentSimulation && currentSimulation.setScale) {
                currentSimulation.setScale(simulationScale);
            }
        });
    }
    
    // Smooth scrolling for navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
                
                // Update active nav link
                document.querySelectorAll('.nav-menu a').forEach(link => link.classList.remove('active'));
                this.classList.add('active');
            }
        });
    });
    
    // FPS Counter
    let lastTime = performance.now();
    let frames = 0;
    
    function updateFPS() {
        frames++;
        const currentTime = performance.now();
        if (currentTime >= lastTime + 1000) {
            const fps = Math.round((frames * 1000) / (currentTime - lastTime));
            const fpsCounter = document.getElementById('fps-counter');
            if (fpsCounter) {
                fpsCounter.textContent = fps;
            }
            frames = 0;
            lastTime = currentTime;
        }
        requestAnimationFrame(updateFPS);
    }
    updateFPS();
}

// Load simulation
function loadSimulation(type) {
    // Clean up previous simulation
    if (currentSimulation && currentSimulation.dispose) {
        currentSimulation.dispose();
    }
    
    const container = document.getElementById('main-canvas');
    const title = document.getElementById('sim-title');
    
    switch(type) {
        case 'solar-system':
            title.textContent = 'Solar System Simulation';
            currentSimulation = new SolarSystemSimulation(container);
            break;
        case 'stars':
            title.textContent = 'Stars & Nebulae Simulation';
            currentSimulation = new StarsSimulation(container);
            break;
        case 'galaxies':
            title.textContent = 'Galaxy Simulation';
            currentSimulation = new GalaxySimulation(container);
            break;
        case 'black-holes':
            title.textContent = 'Black Hole Simulation';
            currentSimulation = new BlackHoleSimulation(container);
            break;
        case 'big-bang':
            title.textContent = 'Big Bang Simulation';
            currentSimulation = new EvolutionSimulation(container, 'big-bang');
            break;
        case 'exoplanets':
            title.textContent = 'Exoplanet System Simulation';
            currentSimulation = new ExoplanetSimulation(container);
            break;
        case 'earth':
            title.textContent = 'Earth System Simulation';
            currentSimulation = new EarthSimulation(container);
            break;
        case 'wormhole':
            title.textContent = 'Wormhole Simulation';
            currentSimulation = new WormholeSimulation(container);
            break;
        case 'supernovae':
            title.textContent = 'Supernova Explosion';
            currentSimulation = new SupernovaSimulation(container);
            break;
        case 'quasar':
            title.textContent = 'Quasar Simulation';
            currentSimulation = new QuasarSimulation(container);
            break;
        case 'dark-matter':
            title.textContent = 'Dark Matter Visualization';
            currentSimulation = new DarkMatterSimulation(container);
            break;
        case 'gravitational-waves':
            title.textContent = 'Gravitational Waves';
            currentSimulation = new GravitationalWavesSimulation(container);
            break;
        case 'pulsar':
            title.textContent = 'Pulsar Simulation';
            currentSimulation = new PulsarSimulation(container);
            break;
        case 'cosmic-web':
            title.textContent = 'Cosmic Web Structure';
            currentSimulation = new CosmicWebSimulation(container);
            break;
        case 'multiverse':
            title.textContent = 'Multiverse Theory';
            currentSimulation = new MultiverseSimulation(container);
            break;
        case 'asteroid-impact':
            title.textContent = 'Asteroid Impact';
            currentSimulation = new AsteroidImpactSimulation(container);
            break;
        case 'magnetar':
            title.textContent = 'Magnetar Simulation';
            currentSimulation = new MagnetarSimulation(container);
            break;
        case 'cosmic-strings':
            title.textContent = 'Cosmic Strings Theory';
            currentSimulation = new CosmicStringsSimulation(container);
            break;
        default:
            title.textContent = 'Solar System Simulation';
            currentSimulation = new SolarSystemSimulation(container);
    }
    
    if (currentSimulation) {
        currentSimulation.init();
        currentSimulation.animate();
    }
}

// Initialize default simulation
function initDefaultSimulation() {
    loadSimulation('solar-system');
}

// Toggle play/pause
function togglePlayPause() {
    isPlaying = !isPlaying;
    const btn = document.getElementById('play-pause');
    const btnSpan = btn.querySelector('span');
    
    if (isPlaying) {
        btnSpan.textContent = '⏸️ Pause';
        if (currentSimulation && currentSimulation.play) {
            currentSimulation.play();
        }
    } else {
        btnSpan.textContent = '▶️ Play';
        if (currentSimulation && currentSimulation.pause) {
            currentSimulation.pause();
        }
    }
}

// Reset simulation
function resetSimulation() {
    if (currentSimulation && currentSimulation.reset) {
        currentSimulation.reset();
    }
}

// Toggle fullscreen
function toggleFullscreen() {
    const container = document.getElementById('main-canvas');
    
    if (!document.fullscreenElement) {
        container.requestFullscreen().catch(err => {
            console.log('Error attempting to enable fullscreen:', err);
        });
    } else {
        document.exitFullscreen();
    }
}

// Start exploration (CTA button)
function startExploration() {
    document.getElementById('simulation-viewer').scrollIntoView({ behavior: 'smooth' });
}

// Load evolution simulation
function loadEvolutionSim(era) {
    loadSimulation('big-bang');
    if (currentSimulation && currentSimulation.setEra) {
        currentSimulation.setEra(era);
    }
    document.getElementById('simulation-viewer').scrollIntoView({ behavior: 'smooth' });
}

// Update info panel
function updateInfoPanel(title, content) {
    const infoPanel = document.getElementById('info-content');
    if (infoPanel) {
        infoPanel.innerHTML = `<h4>${title}</h4><p>${content}</p>`;
    }
}

// Utility function to create celestial body
function createCelestialBody(radius, color, texture = null) {
    const geometry = new THREE.SphereGeometry(radius, 64, 64);
    let material;
    
    if (texture) {
        material = new THREE.MeshStandardMaterial({
            map: texture,
            roughness: 0.7,
            metalness: 0.1
        });
    } else {
        material = new THREE.MeshStandardMaterial({
            color: color,
            roughness: 0.7,
            metalness: 0.1,
            emissive: color,
            emissiveIntensity: 0.2
        });
    }
    
    return new THREE.Mesh(geometry, material);
}

// Utility function to create orbit line
function createOrbitLine(radius, segments = 128) {
    const curve = new THREE.EllipseCurve(
        0, 0,
        radius, radius,
        0, 2 * Math.PI,
        false,
        0
    );
    
    const points = curve.getPoints(segments);
    const geometry = new THREE.BufferGeometry().setFromPoints(points);
    const material = new THREE.LineBasicMaterial({
        color: 0x4a9eff,
        transparent: true,
        opacity: 0.3
    });
    
    const line = new THREE.Line(geometry, material);
    line.rotation.x = Math.PI / 2;
    
    return line;
}
