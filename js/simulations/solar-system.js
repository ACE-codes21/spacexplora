// Solar System Simulation
class SolarSystemSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.planets = [];
        this.sun = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
        this.time = 0;
    }
    
    init() {
        // Clear container
        this.container.innerHTML = '';
        
        // Setup scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        // Setup camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            10000
        );
        this.camera.position.set(0, 300, 300);
        
        // Setup renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        // Setup controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 50;
        this.controls.maxDistance = 1000;
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        const pointLight = new THREE.PointLight(0xffffff, 2, 0);
        pointLight.position.set(0, 0, 0);
        this.scene.add(pointLight);
        
        // Create Sun
        this.createSun();
        
        // Create planets
        this.createPlanets();
        
        // Create starfield
        this.createStarfield();
        
        // Add asteroid belt
        this.createAsteroidBelt();
        
        // Handle window resize
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    createSun() {
        const sunGeometry = new THREE.SphereGeometry(30, 64, 64);
        const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xfdb813,
            emissive: 0xfdb813,
            emissiveIntensity: 1
        });
        
        this.sun = new THREE.Mesh(sunGeometry, sunMaterial);
        this.scene.add(this.sun);
        
        // Add sun glow
        const glowGeometry = new THREE.SphereGeometry(35, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffa500,
            transparent: true,
            opacity: 0.3
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.sun.add(glow);
        
        // Add corona
        const coronaGeometry = new THREE.SphereGeometry(40, 32, 32);
        const coronaMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.1,
            side: THREE.BackSide
        });
        const corona = new THREE.Mesh(coronaGeometry, coronaMaterial);
        this.sun.add(corona);
    }
    
    createPlanets() {
        const planetData = [
            { name: 'Mercury', radius: 3, distance: 50, color: 0x8c7853, speed: 4.15, info: 'Smallest planet, closest to the Sun' },
            { name: 'Venus', radius: 6, distance: 70, color: 0xffc649, speed: 1.62, info: 'Hottest planet with thick atmosphere' },
            { name: 'Earth', radius: 6.5, distance: 100, color: 0x4a9eff, speed: 1, info: 'Our home planet with liquid water' },
            { name: 'Mars', radius: 4, distance: 130, color: 0xff6347, speed: 0.53, info: 'The Red Planet with polar ice caps' },
            { name: 'Jupiter', radius: 20, distance: 200, color: 0xdaa520, speed: 0.08, info: 'Largest planet, gas giant' },
            { name: 'Saturn', radius: 18, distance: 270, color: 0xf4a460, speed: 0.03, info: 'Famous for its ring system' },
            { name: 'Uranus', radius: 12, distance: 340, color: 0x4fd0e7, speed: 0.01, info: 'Ice giant tilted on its side' },
            { name: 'Neptune', radius: 11, distance: 400, color: 0x4169e1, speed: 0.006, info: 'Windiest planet in solar system' }
        ];
        
        planetData.forEach(data => {
            const planet = this.createPlanet(data);
            this.planets.push(planet);
            this.scene.add(planet.system);
            
            // Create orbit line
            const orbitLine = createOrbitLine(data.distance);
            this.scene.add(orbitLine);
        });
        
        // Add Moon to Earth
        this.addMoon();
        
        // Add rings to Saturn
        this.addSaturnRings();
    }
    
    createPlanet(data) {
        const geometry = new THREE.SphereGeometry(data.radius, 32, 32);
        const material = new THREE.MeshStandardMaterial({
            color: data.color,
            roughness: 0.8,
            metalness: 0.2
        });
        
        const mesh = new THREE.Mesh(geometry, material);
        
        // Create pivot for orbital motion
        const system = new THREE.Group();
        mesh.position.x = data.distance;
        system.add(mesh);
        
        // Add atmosphere for Earth-like planets
        if (data.name === 'Earth' || data.name === 'Venus') {
            const atmosphereGeometry = new THREE.SphereGeometry(data.radius * 1.1, 32, 32);
            const atmosphereMaterial = new THREE.MeshBasicMaterial({
                color: data.name === 'Earth' ? 0x6bb5ff : 0xffaa00,
                transparent: true,
                opacity: 0.2,
                side: THREE.BackSide
            });
            const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
            mesh.add(atmosphere);
        }
        
        return {
            system: system,
            mesh: mesh,
            data: data,
            angle: Math.random() * Math.PI * 2
        };
    }
    
    addMoon() {
        const earth = this.planets.find(p => p.data.name === 'Earth');
        if (earth) {
            const moonGeometry = new THREE.SphereGeometry(1.5, 16, 16);
            const moonMaterial = new THREE.MeshStandardMaterial({
                color: 0xaaaaaa,
                roughness: 1
            });
            const moon = new THREE.Mesh(moonGeometry, moonMaterial);
            moon.position.x = 15;
            
            const moonOrbit = new THREE.Group();
            moonOrbit.add(moon);
            earth.mesh.add(moonOrbit);
            earth.moon = moonOrbit;
        }
    }
    
    addSaturnRings() {
        const saturn = this.planets.find(p => p.data.name === 'Saturn');
        if (saturn) {
            const ringGeometry = new THREE.RingGeometry(20, 35, 64);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: 0xb8860b,
                side: THREE.DoubleSide,
                transparent: true,
                opacity: 0.7
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = Math.PI / 2;
            saturn.mesh.add(ring);
        }
    }
    
    createAsteroidBelt() {
        const asteroidBelt = new THREE.Group();
        const asteroidCount = 1000;
        
        for (let i = 0; i < asteroidCount; i++) {
            const size = Math.random() * 0.5 + 0.2;
            const geometry = new THREE.SphereGeometry(size, 6, 6);
            const material = new THREE.MeshStandardMaterial({
                color: 0x888888,
                roughness: 1
            });
            const asteroid = new THREE.Mesh(geometry, material);
            
            const distance = 155 + Math.random() * 20;
            const angle = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 10;
            
            asteroid.position.x = Math.cos(angle) * distance;
            asteroid.position.z = Math.sin(angle) * distance;
            asteroid.position.y = height;
            
            asteroidBelt.add(asteroid);
        }
        
        this.scene.add(asteroidBelt);
        this.asteroidBelt = asteroidBelt;
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.8
        });
        
        const starsVertices = [];
        for (let i = 0; i < 3000; i++) {
            const x = (Math.random() - 0.5) * 2000;
            const y = (Math.random() - 0.5) * 2000;
            const z = (Math.random() - 0.5) * 2000;
            starsVertices.push(x, y, z);
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        
        this.time += 0.001 * this.speed;
        
        // Rotate sun
        if (this.sun) {
            this.sun.rotation.y += 0.001;
        }
        
        // Update planets
        this.planets.forEach(planet => {
            // Orbital motion
            planet.angle += 0.001 * planet.data.speed * this.speed;
            planet.system.rotation.y = planet.angle;
            
            // Planet rotation
            planet.mesh.rotation.y += 0.01;
            
            // Moon rotation
            if (planet.moon) {
                planet.moon.rotation.y += 0.05;
            }
        });
        
        // Rotate asteroid belt slowly
        if (this.asteroidBelt) {
            this.asteroidBelt.rotation.y += 0.0001;
        }
        
        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }
    
    onWindowResize() {
        if (this.container.clientWidth > 0) {
            this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
            this.camera.updateProjectionMatrix();
            this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        }
    }
    
    setSpeed(speed) {
        this.speed = speed;
    }
    
    setScale(scale) {
        // Scale is handled by camera zoom
        this.camera.position.multiplyScalar(2 - scale);
    }
    
    play() {
        this.isPlaying = true;
        this.animate();
    }
    
    pause() {
        this.isPlaying = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
        }
    }
    
    reset() {
        this.time = 0;
        this.planets.forEach(planet => {
            planet.angle = Math.random() * Math.PI * 2;
        });
        this.camera.position.set(0, 300, 300);
        this.controls.target.set(0, 0, 0);
    }
    
    dispose() {
        this.pause();
        if (this.renderer) {
            this.renderer.dispose();
        }
        if (this.container) {
            this.container.innerHTML = '';
        }
    }
}

// Exoplanet Simulation
class ExoplanetSimulation extends SolarSystemSimulation {
    createPlanets() {
        const exoplanetData = [
            { name: 'Hot Jupiter', radius: 18, distance: 60, color: 0xff4500, speed: 8, info: 'Gas giant orbiting very close to star' },
            { name: 'Super Earth', radius: 8, distance: 110, color: 0x32cd32, speed: 2, info: 'Rocky planet larger than Earth' },
            { name: 'Mini Neptune', radius: 10, distance: 160, color: 0x1e90ff, speed: 1, info: 'Ice giant smaller than Neptune' },
            { name: 'Ocean World', radius: 7, distance: 210, color: 0x00ced1, speed: 0.7, info: 'Planet covered entirely in water' }
        ];
        
        exoplanetData.forEach(data => {
            const planet = this.createPlanet(data);
            this.planets.push(planet);
            this.scene.add(planet.system);
            
            const orbitLine = createOrbitLine(data.distance);
            this.scene.add(orbitLine);
        });
    }
}
