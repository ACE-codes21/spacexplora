// Space Evolution Simulation
class EvolutionSimulation {
    constructor(container, era = 'big-bang') {
        this.container = container;
        this.currentEra = era;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
        this.time = 0;
    }
    
    init() {
        this.container.innerHTML = '';
        
        // Setup scene
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        // Setup camera
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            5000
        );
        this.camera.position.set(0, 200, 500);
        
        // Setup renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        // Setup controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        // Load the appropriate era
        this.loadEra(this.currentEra);
        
        window.addEventListener('resize', () => this.onWindowResize());
    }
    
    loadEra(era) {
        // Clear current scene
        while(this.scene.children.length > 0) { 
            this.scene.remove(this.scene.children[0]); 
        }
        
        // Re-add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        this.currentEra = era;
        
        switch(era) {
            case 'big-bang':
                this.createBigBang();
                updateInfoPanel('The Big Bang', 'The universe begins with a massive expansion from a singularity. All matter, energy, space, and time originate from this moment 13.8 billion years ago.');
                break;
            case 'first-stars':
                this.createFirstStars();
                updateInfoPanel('First Stars', 'Population III stars form from primordial hydrogen and helium. These massive stars were the first to shine in the universe.');
                break;
            case 'galaxies':
                this.createGalaxyFormation();
                updateInfoPanel('Galaxy Formation', 'Gravity pulls matter together to form the first galaxies. Dark matter halos guide the formation of galactic structures.');
                break;
            case 'solar-system':
                this.createSolarSystemFormation();
                updateInfoPanel('Solar System Formation', 'A molecular cloud collapses to form our Sun and planets. The process takes millions of years.');
                break;
            case 'modern':
                this.createModernEra();
                updateInfoPanel('Modern Era', 'Advanced telescopes reveal the cosmic web, exoplanets, black holes, and the accelerating expansion of the universe.');
                break;
            default:
                this.createBigBang();
        }
    }
    
    createBigBang() {
        this.elements = [];
        
        // Create expanding sphere representing the universe
        const sphereGeometry = new THREE.SphereGeometry(1, 32, 32);
        const sphereMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.8,
            side: THREE.DoubleSide
        });
        const universe = new THREE.Mesh(sphereGeometry, sphereMaterial);
        this.scene.add(universe);
        this.elements.push({ mesh: universe, type: 'universe', scale: 1 });
        
        // Add energy particles expanding outward
        const particleCount = 10000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const velocities = [];
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            positions[i3] = 0;
            positions[i3 + 1] = 0;
            positions[i3 + 2] = 0;
            
            // Random velocities
            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.5) * 2
            ).normalize().multiplyScalar(Math.random() * 5);
            velocities.push(velocity);
            
            // Hot colors (white, yellow, orange)
            const color = new THREE.Color();
            color.setHSL(Math.random() * 0.15, 1, 0.5 + Math.random() * 0.5);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true
        });
        
        const particles = new THREE.Points(geometry, material);
        this.scene.add(particles);
        this.elements.push({ mesh: particles, type: 'particles', velocities: velocities });
        
        // Add glowing center
        const glowGeometry = new THREE.SphereGeometry(5, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.9
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        this.scene.add(glow);
        this.elements.push({ mesh: glow, type: 'glow' });
    }
    
    createFirstStars() {
        this.elements = [];
        
        // Create multiple primordial stars
        for (let i = 0; i < 15; i++) {
            const size = 20 + Math.random() * 40;
            const geometry = new THREE.SphereGeometry(size, 32, 32);
            const material = new THREE.MeshBasicMaterial({
                color: 0x9999ff,
                emissive: 0x6666ff,
                emissiveIntensity: 1
            });
            const star = new THREE.Mesh(geometry, material);
            
            // Random positions
            star.position.set(
                (Math.random() - 0.5) * 800,
                (Math.random() - 0.5) * 800,
                (Math.random() - 0.5) * 800
            );
            
            // Add glow
            const glowGeometry = new THREE.SphereGeometry(size * 1.3, 32, 32);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0x8888ff,
                transparent: true,
                opacity: 0.3,
                side: THREE.BackSide
            });
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            star.add(glow);
            
            this.scene.add(star);
            this.elements.push({ mesh: star, type: 'star', rotation: Math.random() * 0.01 });
        }
        
        // Add primordial gas clouds
        for (let i = 0; i < 20; i++) {
            const size = 50 + Math.random() * 100;
            const geometry = new THREE.SphereGeometry(size, 16, 16);
            const material = new THREE.MeshBasicMaterial({
                color: 0x333366,
                transparent: true,
                opacity: 0.15,
                side: THREE.DoubleSide
            });
            const cloud = new THREE.Mesh(geometry, material);
            
            cloud.position.set(
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 1000
            );
            
            this.scene.add(cloud);
            this.elements.push({ mesh: cloud, type: 'cloud', rotation: Math.random() * 0.001 });
        }
        
        this.createStarfield();
    }
    
    createGalaxyFormation() {
        this.elements = [];
        
        // Create multiple proto-galaxies forming
        for (let i = 0; i < 5; i++) {
            const galaxyGroup = new THREE.Group();
            
            // Create spiral structure
            const particleCount = 20000;
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            
            const colorInside = new THREE.Color(0xff6030);
            const colorOutside = new THREE.Color(0x1b3984);
            
            for (let j = 0; j < particleCount; j++) {
                const j3 = j * 3;
                const radius = Math.random() * 200;
                const angle = Math.random() * Math.PI * 2;
                const height = (Math.random() - 0.5) * 30;
                
                positions[j3] = Math.cos(angle) * radius;
                positions[j3 + 1] = height;
                positions[j3 + 2] = Math.sin(angle) * radius;
                
                const color = colorInside.clone().lerp(colorOutside, radius / 200);
                colors[j3] = color.r;
                colors[j3 + 1] = color.g;
                colors[j3 + 2] = color.b;
            }
            
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const material = new THREE.PointsMaterial({
                size: 2,
                vertexColors: true,
                blending: THREE.AdditiveBlending
            });
            
            const galaxy = new THREE.Points(geometry, material);
            galaxyGroup.add(galaxy);
            
            // Position galaxies
            galaxyGroup.position.set(
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 500,
                (Math.random() - 0.5) * 1000
            );
            
            this.scene.add(galaxyGroup);
            this.elements.push({ mesh: galaxyGroup, type: 'galaxy', rotation: 0.001 });
        }
        
        // Add dark matter halo visualization
        const haloGeometry = new THREE.SphereGeometry(400, 32, 32);
        const haloMaterial = new THREE.MeshBasicMaterial({
            color: 0x660066,
            transparent: true,
            opacity: 0.05,
            wireframe: true
        });
        const halo = new THREE.Mesh(haloGeometry, haloMaterial);
        this.scene.add(halo);
        this.elements.push({ mesh: halo, type: 'halo', rotation: 0.0005 });
        
        this.createStarfield();
    }
    
    createSolarSystemFormation() {
        this.elements = [];
        
        // Create protoplanetary disk
        const diskParticles = 15000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(diskParticles * 3);
        const colors = new Float32Array(diskParticles * 3);
        
        const colorInner = new THREE.Color(0xffa500);
        const colorOuter = new THREE.Color(0x8b4513);
        
        for (let i = 0; i < diskParticles; i++) {
            const i3 = i * 3;
            const radius = 30 + Math.random() * 300;
            const angle = Math.random() * Math.PI * 2;
            const height = (Math.random() - 0.5) * 10 * (1 - radius / 330);
            
            positions[i3] = Math.cos(angle) * radius;
            positions[i3 + 1] = height;
            positions[i3 + 2] = Math.sin(angle) * radius;
            
            const color = colorInner.clone().lerp(colorOuter, radius / 330);
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        });
        
        const disk = new THREE.Points(geometry, material);
        this.scene.add(disk);
        this.elements.push({ mesh: disk, type: 'disk', rotation: 0.002 });
        
        // Create forming Sun
        const sunGeometry = new THREE.SphereGeometry(25, 32, 32);
        const sunMaterial = new THREE.MeshBasicMaterial({
            color: 0xffa500,
            emissive: 0xffa500,
            emissiveIntensity: 0.8
        });
        const sun = new THREE.Mesh(sunGeometry, sunMaterial);
        
        const glowGeometry = new THREE.SphereGeometry(35, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xff8800,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        sun.add(glow);
        
        this.scene.add(sun);
        this.elements.push({ mesh: sun, type: 'sun', rotation: 0.005 });
        
        // Create forming planets
        const planetDistances = [60, 100, 150, 220, 280];
        planetDistances.forEach(distance => {
            const planetSize = 3 + Math.random() * 8;
            const planetGeometry = new THREE.SphereGeometry(planetSize, 16, 16);
            const planetMaterial = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(Math.random(), 0.5, 0.5),
                transparent: true,
                opacity: 0.7
            });
            const planet = new THREE.Mesh(planetGeometry, planetMaterial);
            
            const angle = Math.random() * Math.PI * 2;
            planet.position.set(
                Math.cos(angle) * distance,
                0,
                Math.sin(angle) * distance
            );
            
            this.scene.add(planet);
            this.elements.push({ 
                mesh: planet, 
                type: 'planet', 
                angle: angle,
                distance: distance,
                speed: 0.001 / distance
            });
        });
        
        this.createStarfield();
    }
    
    createModernEra() {
        this.elements = [];
        
        // Create cosmic web structure
        const webPoints = [];
        const webGeometry = new THREE.BufferGeometry();
        
        // Create nodes (galaxy clusters)
        const nodes = [];
        for (let i = 0; i < 30; i++) {
            nodes.push(new THREE.Vector3(
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 1000,
                (Math.random() - 0.5) * 1000
            ));
        }
        
        // Connect nearby nodes
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                if (nodes[i].distanceTo(nodes[j]) < 400) {
                    webPoints.push(nodes[i], nodes[j]);
                }
            }
        }
        
        webGeometry.setFromPoints(webPoints);
        const webMaterial = new THREE.LineBasicMaterial({
            color: 0x4a9eff,
            transparent: true,
            opacity: 0.3
        });
        const web = new THREE.LineSegments(webGeometry, webMaterial);
        this.scene.add(web);
        this.elements.push({ mesh: web, type: 'web' });
        
        // Add galaxies at nodes
        nodes.forEach(node => {
            const galaxyGeometry = new THREE.SphereGeometry(20, 16, 16);
            const galaxyMaterial = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                emissive: 0x4a9eff,
                emissiveIntensity: 0.5
            });
            const galaxy = new THREE.Mesh(galaxyGeometry, galaxyMaterial);
            galaxy.position.copy(node);
            this.scene.add(galaxy);
            this.elements.push({ mesh: galaxy, type: 'galaxy', rotation: 0.001 });
        });
        
        // Add exoplanet system
        this.createExoplanetSystem();
        
        // Add distant quasar
        const quasarGeometry = new THREE.SphereGeometry(10, 16, 16);
        const quasarMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 1
        });
        const quasar = new THREE.Mesh(quasarGeometry, quasarMaterial);
        quasar.position.set(-500, 200, -500);
        this.scene.add(quasar);
        this.elements.push({ mesh: quasar, type: 'quasar' });
        
        this.createStarfield();
    }
    
    createExoplanetSystem() {
        const group = new THREE.Group();
        
        // Central star
        const starGeometry = new THREE.SphereGeometry(15, 32, 32);
        const starMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            emissive: 0xff6600
        });
        const star = new THREE.Mesh(starGeometry, starMaterial);
        group.add(star);
        
        // Add exoplanets
        const exoplanetData = [
            { radius: 8, distance: 40, color: 0xff4500 },
            { radius: 6, distance: 70, color: 0x32cd32 },
            { radius: 10, distance: 110, color: 0x1e90ff }
        ];
        
        exoplanetData.forEach(data => {
            const planetGeometry = new THREE.SphereGeometry(data.radius, 16, 16);
            const planetMaterial = new THREE.MeshBasicMaterial({
                color: data.color,
                emissive: data.color,
                emissiveIntensity: 0.3
            });
            const planet = new THREE.Mesh(planetGeometry, planetMaterial);
            planet.position.x = data.distance;
            
            const orbitLine = createOrbitLine(data.distance, 64);
            group.add(orbitLine);
            group.add(planet);
        });
        
        group.position.set(300, -200, 300);
        this.scene.add(group);
        this.elements.push({ mesh: group, type: 'exoplanet-system', rotation: 0.002 });
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.6
        });
        
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            const x = (Math.random() - 0.5) * 3000;
            const y = (Math.random() - 0.5) * 3000;
            const z = (Math.random() - 0.5) * 3000;
            starsVertices.push(x, y, z);
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        this.time += 0.01 * this.speed;
        
        // Animate elements based on type
        this.elements.forEach(element => {
            switch(element.type) {
                case 'universe':
                    // Expand the universe
                    element.scale += 0.5 * this.speed;
                    element.mesh.scale.set(element.scale, element.scale, element.scale);
                    element.mesh.material.opacity = Math.max(0, 1 - element.scale / 500);
                    break;
                case 'particles':
                    // Move particles outward
                    const positions = element.mesh.geometry.attributes.position.array;
                    for (let i = 0; i < element.velocities.length; i++) {
                        const i3 = i * 3;
                        positions[i3] += element.velocities[i].x * this.speed;
                        positions[i3 + 1] += element.velocities[i].y * this.speed;
                        positions[i3 + 2] += element.velocities[i].z * this.speed;
                    }
                    element.mesh.geometry.attributes.position.needsUpdate = true;
                    break;
                case 'glow':
                    // Pulse glow
                    const glowScale = 1 + Math.sin(this.time * 0.5) * 0.3;
                    element.mesh.scale.set(glowScale, glowScale, glowScale);
                    break;
                case 'star':
                case 'cloud':
                case 'galaxy':
                case 'disk':
                case 'sun':
                case 'halo':
                case 'exoplanet-system':
                    element.mesh.rotation.y += element.rotation * this.speed;
                    break;
                case 'planet':
                    // Orbital motion
                    element.angle += element.speed * this.speed;
                    element.mesh.position.x = Math.cos(element.angle) * element.distance;
                    element.mesh.position.z = Math.sin(element.angle) * element.distance;
                    break;
            }
        });
        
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
    
    setEra(era) {
        this.loadEra(era);
    }
    
    setSpeed(speed) {
        this.speed = speed;
    }
    
    setScale(scale) {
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
        this.camera.position.set(0, 200, 500);
        this.controls.target.set(0, 0, 0);
        this.loadEra(this.currentEra);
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
