// Wormhole Simulation
class WormholeSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            3000
        );
        this.camera.position.set(0, 200, 400);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        this.createWormhole();
        this.createSpacetimeGrid();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Wormhole', 'A theoretical bridge through spacetime connecting two distant points. Based on Einstein\'s field equations, wormholes could allow faster-than-light travel.');
    }
    
    createWormhole() {
        const wormholeGroup = new THREE.Group();
        
        // Create throat of wormhole using torus
        const torusGeometry = new THREE.TorusGeometry(60, 20, 32, 100);
        const torusMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            wireframe: true,
            transparent: true,
            opacity: 0.6
        });
        const throat = new THREE.Mesh(torusGeometry, torusMaterial);
        wormholeGroup.add(throat);
        
        // Create entrance portal
        const portalGeometry = new THREE.RingGeometry(40, 80, 64);
        const portalMaterial = new THREE.MeshBasicMaterial({
            color: 0x4a00ff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.4
        });
        const portal1 = new THREE.Mesh(portalGeometry, portalMaterial);
        portal1.position.z = 100;
        wormholeGroup.add(portal1);
        
        const portal2 = portal1.clone();
        portal2.position.z = -100;
        wormholeGroup.add(portal2);
        
        // Add event horizon effects
        for (let i = 0; i < 3; i++) {
            const ringGeometry = new THREE.RingGeometry(60 + i * 10, 65 + i * 10, 64);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.3 - i * 0.1,
                side: THREE.DoubleSide
            });
            const ring1 = new THREE.Mesh(ringGeometry, ringMaterial);
            ring1.position.z = 100;
            wormholeGroup.add(ring1);
            
            const ring2 = ring1.clone();
            ring2.position.z = -100;
            wormholeGroup.add(ring2);
        }
        
        // Create energy particles flowing through
        this.createEnergyFlow(wormholeGroup);
        
        this.scene.add(wormholeGroup);
        this.wormholeGroup = wormholeGroup;
    }
    
    createEnergyFlow(parent) {
        const particleCount = 1000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 50 + Math.random() * 20;
            const z = (Math.random() - 0.5) * 200;
            
            positions[i * 3] = Math.cos(angle) * radius;
            positions[i * 3 + 1] = Math.sin(angle) * radius;
            positions[i * 3 + 2] = z;
            
            const color = new THREE.Color();
            color.setHSL(0.5 + Math.random() * 0.2, 1, 0.5);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true
        });
        
        this.energyParticles = new THREE.Points(geometry, material);
        parent.add(this.energyParticles);
    }
    
    createSpacetimeGrid() {
        const gridSize = 500;
        const divisions = 20;
        
        const gridHelper = new THREE.GridHelper(gridSize, divisions, 0x00ffff, 0x004466);
        gridHelper.position.y = -100;
        this.scene.add(gridHelper);
        
        const gridHelper2 = gridHelper.clone();
        gridHelper2.position.y = 100;
        gridHelper2.rotation.x = Math.PI;
        this.scene.add(gridHelper2);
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
        
        if (this.wormholeGroup) {
            this.wormholeGroup.rotation.z += 0.002 * this.speed;
        }
        
        if (this.energyParticles) {
            const positions = this.energyParticles.geometry.attributes.position.array;
            for (let i = 0; i < positions.length; i += 3) {
                positions[i + 2] -= 2 * this.speed;
                if (positions[i + 2] < -100) {
                    positions[i + 2] = 100;
                }
            }
            this.energyParticles.geometry.attributes.position.needsUpdate = true;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { this.camera.position.set(0, 200, 400); this.controls.target.set(0, 0, 0); }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Supernova Simulation
class SupernovaSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
        this.explosionTime = 0;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 3000);
        this.camera.position.set(0, 200, 500);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        this.createStar();
        this.createExplosion();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Supernova', 'The explosive death of a massive star. In seconds, a supernova can release as much energy as the Sun will in its entire lifetime, creating heavy elements and neutron stars or black holes.');
    }
    
    createStar() {
        const starGeometry = new THREE.SphereGeometry(50, 32, 32);
        const starMaterial = new THREE.MeshBasicMaterial({
            color: 0xff4500,
            emissive: 0xff4500,
            emissiveIntensity: 1
        });
        this.star = new THREE.Mesh(starGeometry, starMaterial);
        this.scene.add(this.star);
        
        // Core
        const coreGeometry = new THREE.SphereGeometry(30, 32, 32);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            emissive: 0xffffff
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        this.star.add(core);
    }
    
    createExplosion() {
        this.explosionParticles = [];
        
        // Create multiple layers of explosion
        for (let layer = 0; layer < 5; layer++) {
            const particleCount = 2000;
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const velocities = [];
            const colors = new Float32Array(particleCount * 3);
            
            for (let i = 0; i < particleCount; i++) {
                positions[i * 3] = 0;
                positions[i * 3 + 1] = 0;
                positions[i * 3 + 2] = 0;
                
                const velocity = new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10,
                    (Math.random() - 0.5) * 10
                ).normalize().multiplyScalar(5 + layer * 2);
                velocities.push(velocity);
                
                const color = new THREE.Color();
                if (layer === 0) color.setHex(0xffffff);
                else if (layer === 1) color.setHex(0xffff00);
                else if (layer === 2) color.setHex(0xff6600);
                else if (layer === 3) color.setHex(0xff0000);
                else color.setHex(0x660000);
                
                colors[i * 3] = color.r;
                colors[i * 3 + 1] = color.g;
                colors[i * 3 + 2] = color.b;
            }
            
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const material = new THREE.PointsMaterial({
                size: 3 + layer,
                vertexColors: true,
                blending: THREE.AdditiveBlending,
                transparent: true
            });
            
            const particles = new THREE.Points(geometry, material);
            particles.visible = false;
            this.scene.add(particles);
            
            this.explosionParticles.push({
                mesh: particles,
                velocities: velocities,
                startTime: layer * 10
            });
        }
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 8000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        this.explosionTime += this.speed;
        
        // Star pulsing before explosion
        if (this.explosionTime < 100 && this.star) {
            const scale = 1 + Math.sin(this.explosionTime * 0.1) * 0.2;
            this.star.scale.set(scale, scale, scale);
        }
        
        // Explosion
        if (this.explosionTime > 100) {
            if (this.star) {
                this.star.visible = false;
            }
            
            this.explosionParticles.forEach(layer => {
                if (this.explosionTime > layer.startTime + 100) {
                    layer.mesh.visible = true;
                    const positions = layer.mesh.geometry.attributes.position.array;
                    
                    for (let i = 0; i < layer.velocities.length; i++) {
                        const i3 = i * 3;
                        positions[i3] += layer.velocities[i].x * this.speed;
                        positions[i3 + 1] += layer.velocities[i].y * this.speed;
                        positions[i3 + 2] += layer.velocities[i].z * this.speed;
                    }
                    layer.mesh.geometry.attributes.position.needsUpdate = true;
                }
            });
        }
        
        // Reset after full explosion
        if (this.explosionTime > 400) {
            this.explosionTime = 0;
            if (this.star) this.star.visible = true;
            this.explosionParticles.forEach(layer => {
                layer.mesh.visible = false;
                const positions = layer.mesh.geometry.attributes.position.array;
                for (let i = 0; i < positions.length; i++) {
                    positions[i] = 0;
                }
            });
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { 
        this.explosionTime = 0;
        this.camera.position.set(0, 200, 500);
        this.controls.target.set(0, 0, 0);
        if (this.star) this.star.visible = true;
        this.explosionParticles.forEach(layer => layer.mesh.visible = false);
    }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Quasar Simulation
class QuasarSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 5000);
        this.camera.position.set(300, 300, 600);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.3;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        this.createQuasar();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Quasar', 'Quasi-stellar radio sources - the most luminous objects in the universe. Powered by supermassive black holes consuming matter, they can outshine entire galaxies.');
    }
    
    createQuasar() {
        const quasarGroup = new THREE.Group();
        
        // Central black hole
        const bhGeometry = new THREE.SphereGeometry(20, 32, 32);
        const bhMaterial = new THREE.MeshBasicMaterial({ color: 0x000000 });
        const blackHole = new THREE.Mesh(bhGeometry, bhMaterial);
        quasarGroup.add(blackHole);
        
        // Intense core glow
        const glowGeometry = new THREE.SphereGeometry(40, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.9
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        quasarGroup.add(glow);
        
        // Bright accretion disk
        const diskParticles = 10000;
        const diskGeometry = new THREE.BufferGeometry();
        const diskPositions = new Float32Array(diskParticles * 3);
        const diskColors = new Float32Array(diskParticles * 3);
        
        for (let i = 0; i < diskParticles; i++) {
            const angle = Math.random() * Math.PI * 2;
            const radius = 50 + Math.random() * 200;
            const height = (Math.random() - 0.5) * 20;
            
            diskPositions[i * 3] = Math.cos(angle) * radius;
            diskPositions[i * 3 + 1] = height;
            diskPositions[i * 3 + 2] = Math.sin(angle) * radius;
            
            const color = new THREE.Color();
            color.setHSL(0.1 + Math.random() * 0.1, 1, 0.8);
            diskColors[i * 3] = color.r;
            diskColors[i * 3 + 1] = color.g;
            diskColors[i * 3 + 2] = color.b;
        }
        
        diskGeometry.setAttribute('position', new THREE.BufferAttribute(diskPositions, 3));
        diskGeometry.setAttribute('color', new THREE.BufferAttribute(diskColors, 3));
        
        this.disk = new THREE.Points(diskGeometry, new THREE.PointsMaterial({
            size: 3,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        }));
        quasarGroup.add(this.disk);
        
        // Powerful jets
        const jetGeometry = new THREE.CylinderGeometry(5, 30, 800, 32);
        const jetMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.6
        });
        
        const topJet = new THREE.Mesh(jetGeometry, jetMaterial);
        topJet.position.y = 420;
        quasarGroup.add(topJet);
        
        const bottomJet = new THREE.Mesh(jetGeometry, jetMaterial);
        bottomJet.position.y = -420;
        quasarGroup.add(bottomJet);
        
        // Radiation sphere
        for (let i = 0; i < 5; i++) {
            const radGeometry = new THREE.SphereGeometry(100 + i * 50, 16, 16);
            const radMaterial = new THREE.MeshBasicMaterial({
                color: 0xffffff,
                transparent: true,
                opacity: 0.1 - i * 0.015,
                wireframe: true
            });
            const radiation = new THREE.Mesh(radGeometry, radMaterial);
            quasarGroup.add(radiation);
        }
        
        this.scene.add(quasarGroup);
        this.quasarGroup = quasarGroup;
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 10000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 4000,
                (Math.random() - 0.5) * 4000,
                (Math.random() - 0.5) * 4000
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        
        if (this.quasarGroup) {
            this.quasarGroup.rotation.y += 0.001 * this.speed;
        }
        
        if (this.disk) {
            this.disk.rotation.y += 0.003 * this.speed;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { this.camera.position.set(300, 300, 600); this.controls.target.set(0, 0, 0); }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Dark Matter Simulation
class DarkMatterSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 5000);
        this.camera.position.set(400, 400, 800);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.2;
        
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        this.createDarkMatterHalo();
        this.createVisibleGalaxy();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Dark Matter', 'Invisible matter making up 85% of the universe\'s mass. It doesn\'t emit light but its gravitational effects hold galaxies together and shape cosmic structure.');
    }
    
    createDarkMatterHalo() {
        const particleCount = 50000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const radius = Math.random() * 600;
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
            
            const color = new THREE.Color();
            color.setHSL(0.7, 0.5, 0.3);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        this.darkMatter = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        }));
        
        this.scene.add(this.darkMatter);
    }
    
    createVisibleGalaxy() {
        const particleCount = 20000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const radius = Math.random() * 300;
            const angle = Math.random() * Math.PI * 2;
            const spiral = radius * 0.5;
            
            positions[i * 3] = Math.cos(angle + spiral) * radius;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 20;
            positions[i * 3 + 2] = Math.sin(angle + spiral) * radius;
            
            const color = new THREE.Color();
            color.setHSL(0.1, 1, 0.8);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        this.galaxy = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        }));
        
        this.scene.add(this.galaxy);
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 3000,
                (Math.random() - 0.5) * 3000,
                (Math.random() - 0.5) * 3000
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        
        if (this.darkMatter) {
            this.darkMatter.rotation.y += 0.0005 * this.speed;
        }
        
        if (this.galaxy) {
            this.galaxy.rotation.y += 0.001 * this.speed;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { this.camera.position.set(400, 400, 800); this.controls.target.set(0, 0, 0); }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Gravitational Waves Simulation
class GravitationalWavesSimulation {
    constructor(container) {
        this.container = container;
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
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 3000);
        this.camera.position.set(0, 400, 600);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        this.createBinarySystem();
        this.createSpacetimeGrid();
        this.createWaves();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Gravitational Waves', 'Ripples in spacetime caused by accelerating massive objects. First detected in 2015, they provide a new way to observe the universe.');
    }
    
    createBinarySystem() {
        const group = new THREE.Group();
        
        // Black hole 1
        const bh1Geometry = new THREE.SphereGeometry(20, 32, 32);
        const bh1Material = new THREE.MeshBasicMaterial({ color: 0x00ffff, emissive: 0x00ffff });
        this.bh1 = new THREE.Mesh(bh1Geometry, bh1Material);
        this.bh1.position.x = 100;
        group.add(this.bh1);
        
        // Black hole 2
        const bh2Geometry = new THREE.SphereGeometry(18, 32, 32);
        const bh2Material = new THREE.MeshBasicMaterial({ color: 0xff00ff, emissive: 0xff00ff });
        this.bh2 = new THREE.Mesh(bh2Geometry, bh2Material);
        this.bh2.position.x = -100;
        group.add(this.bh2);
        
        this.scene.add(group);
        this.binarySystem = group;
    }
    
    createSpacetimeGrid() {
        const size = 800;
        const divisions = 40;
        
        const geometry = new THREE.PlaneGeometry(size, size, divisions, divisions);
        const material = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            wireframe: true,
            transparent: true,
            opacity: 0.3
        });
        
        this.spacetimeGrid = new THREE.Mesh(geometry, material);
        this.spacetimeGrid.rotation.x = -Math.PI / 2;
        this.scene.add(this.spacetimeGrid);
        
        this.gridVertices = this.spacetimeGrid.geometry.attributes.position;
    }
    
    createWaves() {
        this.waveRings = [];
        
        for (let i = 0; i < 10; i++) {
            const ringGeometry = new THREE.RingGeometry(50 + i * 40, 55 + i * 40, 64);
            const ringMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.5 - i * 0.04,
                side: THREE.DoubleSide
            });
            const ring = new THREE.Mesh(ringGeometry, ringMaterial);
            ring.rotation.x = -Math.PI / 2;
            this.scene.add(ring);
            this.waveRings.push(ring);
        }
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        this.time += 0.02 * this.speed;
        
        // Orbit binary system
        if (this.binarySystem) {
            this.binarySystem.rotation.y += 0.01 * this.speed;
        }
        
        // Distort spacetime grid
        if (this.spacetimeGrid && this.gridVertices) {
            const positions = this.gridVertices.array;
            for (let i = 0; i < positions.length; i += 3) {
                const x = positions[i];
                const z = positions[i + 2];
                const distance = Math.sqrt(x * x + z * z);
                const wave = Math.sin(distance * 0.01 - this.time) * 20;
                positions[i + 1] = wave * Math.exp(-distance * 0.002);
            }
            this.gridVertices.needsUpdate = true;
        }
        
        // Animate wave rings
        this.waveRings.forEach((ring, index) => {
            const scale = 1 + Math.sin(this.time + index * 0.3) * 0.1;
            ring.scale.set(scale, scale, 1);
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { 
        this.time = 0;
        this.camera.position.set(0, 400, 600);
        this.controls.target.set(0, 0, 0);
    }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Pulsar Simulation
class PulsarSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
        this.pulseTime = 0;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 3000);
        this.camera.position.set(200, 200, 400);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        this.createPulsar();
        this.createBeams();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Pulsar', 'Rapidly spinning neutron star emitting beams of electromagnetic radiation. Can spin hundreds of times per second with precision rivaling atomic clocks.');
    }
    
    createPulsar() {
        const pulsarGroup = new THREE.Group();
        
        // Neutron star core
        const coreGeometry = new THREE.SphereGeometry(15, 32, 32);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            emissive: 0xffffff
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        pulsarGroup.add(core);
        
        // Magnetic field lines
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const curvePoints = [];
            
            for (let j = 0; j <= 50; j++) {
                const t = j / 50;
                const radius = 30 + t * 100;
                const height = Math.sin(t * Math.PI) * 80;
                
                curvePoints.push(new THREE.Vector3(
                    Math.cos(angle) * radius,
                    height,
                    Math.sin(angle) * radius
                ));
            }
            
            const curve = new THREE.CatmullRomCurve3(curvePoints);
            const tubeGeometry = new THREE.TubeGeometry(curve, 50, 1, 8, false);
            const tubeMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                transparent: true,
                opacity: 0.4
            });
            const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
            pulsarGroup.add(tube);
        }
        
        this.scene.add(pulsarGroup);
        this.pulsarGroup = pulsarGroup;
    }
    
    createBeams() {
        this.beams = [];
        
        // Create two radiation beams
        for (let i = 0; i < 2; i++) {
            const beamGeometry = new THREE.CylinderGeometry(2, 20, 500, 32);
            const beamMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ff00,
                transparent: true,
                opacity: 0.7
            });
            const beam = new THREE.Mesh(beamGeometry, beamMaterial);
            beam.rotation.z = i * Math.PI;
            beam.position.x = 250;
            this.pulsarGroup.add(beam);
            this.beams.push(beam);
        }
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 2000,
                (Math.random() - 0.5) * 2000,
                (Math.random() - 0.5) * 2000
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        this.pulseTime += 0.05 * this.speed;
        
        // Rapid rotation
        if (this.pulsarGroup) {
            this.pulsarGroup.rotation.y += 0.05 * this.speed;
        }
        
        // Pulse beams
        this.beams.forEach(beam => {
            const pulse = 0.5 + Math.sin(this.pulseTime) * 0.3;
            beam.material.opacity = pulse;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { 
        this.pulseTime = 0;
        this.camera.position.set(200, 200, 400);
        this.controls.target.set(0, 0, 0);
    }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Cosmic Web Simulation
class CosmicWebSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 8000);
        this.camera.position.set(1000, 1000, 1500);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.2;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        this.createCosmicWeb();
        this.createGalaxyClusters();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Cosmic Web', 'The large-scale structure of the universe - a vast network of galaxy filaments separated by enormous voids, resembling a cosmic spider web.');
    }
    
    createCosmicWeb() {
        const nodes = [];
        const nodeCount = 50;
        
        // Create node positions
        for (let i = 0; i < nodeCount; i++) {
            nodes.push(new THREE.Vector3(
                (Math.random() - 0.5) * 2000,
                (Math.random() - 0.5) * 2000,
                (Math.random() - 0.5) * 2000
            ));
        }
        
        // Create filaments connecting nearby nodes
        const filamentMaterial = new THREE.LineBasicMaterial({
            color: 0x4488ff,
            transparent: true,
            opacity: 0.4
        });
        
        for (let i = 0; i < nodes.length; i++) {
            for (let j = i + 1; j < nodes.length; j++) {
                const distance = nodes[i].distanceTo(nodes[j]);
                
                if (distance < 600) {
                    const geometry = new THREE.BufferGeometry().setFromPoints([nodes[i], nodes[j]]);
                    const line = new THREE.Line(geometry, filamentMaterial);
                    this.scene.add(line);
                }
            }
        }
        
        this.nodes = nodes;
    }
    
    createGalaxyClusters() {
        this.nodes.forEach(node => {
            const clusterSize = 100 + Math.random() * 200;
            const particleCount = 500 + Math.floor(Math.random() * 1000);
            
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            
            for (let i = 0; i < particleCount; i++) {
                const radius = Math.random() * clusterSize;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                
                positions[i * 3] = node.x + radius * Math.sin(phi) * Math.cos(theta);
                positions[i * 3 + 1] = node.y + radius * Math.sin(phi) * Math.sin(theta);
                positions[i * 3 + 2] = node.z + radius * Math.cos(phi);
                
                const color = new THREE.Color();
                color.setHSL(0.55 + Math.random() * 0.1, 0.8, 0.6);
                colors[i * 3] = color.r;
                colors[i * 3 + 1] = color.g;
                colors[i * 3 + 2] = color.b;
            }
            
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const particles = new THREE.Points(geometry, new THREE.PointsMaterial({
                size: 2,
                vertexColors: true,
                blending: THREE.AdditiveBlending
            }));
            
            this.scene.add(particles);
        });
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { this.camera.position.set(1000, 1000, 1500); this.controls.target.set(0, 0, 0); }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Multiverse Simulation
class MultiverseSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000510);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 5000);
        this.camera.position.set(0, 500, 1200);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.3;
        
        const ambientLight = new THREE.AmbientLight(0x404040, 0.5);
        this.scene.add(ambientLight);
        
        this.createUniverseBubbles();
        this.createQuantumFoam();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Multiverse', 'Theoretical concept suggesting our universe is one of many. Each "bubble universe" may have different physical laws and constants.');
    }
    
    createUniverseBubbles() {
        this.bubbles = [];
        const bubbleCount = 20;
        
        for (let i = 0; i < bubbleCount; i++) {
            const size = 50 + Math.random() * 100;
            const x = (Math.random() - 0.5) * 1500;
            const y = (Math.random() - 0.5) * 1500;
            const z = (Math.random() - 0.5) * 1500;
            
            // Bubble shell
            const geometry = new THREE.SphereGeometry(size, 32, 32);
            const material = new THREE.MeshBasicMaterial({
                color: new THREE.Color().setHSL(Math.random(), 0.8, 0.5),
                transparent: true,
                opacity: 0.2,
                wireframe: false,
                side: THREE.DoubleSide
            });
            const bubble = new THREE.Mesh(geometry, material);
            bubble.position.set(x, y, z);
            this.scene.add(bubble);
            
            // Universe interior
            const particleCount = 2000;
            const particlesGeometry = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const colors = new Float32Array(particleCount * 3);
            
            for (let j = 0; j < particleCount; j++) {
                const radius = Math.random() * size * 0.9;
                const theta = Math.random() * Math.PI * 2;
                const phi = Math.acos(2 * Math.random() - 1);
                
                positions[j * 3] = radius * Math.sin(phi) * Math.cos(theta);
                positions[j * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
                positions[j * 3 + 2] = radius * Math.cos(phi);
                
                const color = material.color;
                colors[j * 3] = color.r;
                colors[j * 3 + 1] = color.g;
                colors[j * 3 + 2] = color.b;
            }
            
            particlesGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            particlesGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
            
            const particles = new THREE.Points(particlesGeometry, new THREE.PointsMaterial({
                size: 1,
                vertexColors: true,
                blending: THREE.AdditiveBlending
            }));
            
            particles.position.copy(bubble.position);
            this.scene.add(particles);
            
            this.bubbles.push({ bubble, particles });
        }
    }
    
    createQuantumFoam() {
        const foamCount = 5000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(foamCount * 3);
        const colors = new Float32Array(foamCount * 3);
        
        for (let i = 0; i < foamCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 2000;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 2000;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 2000;
            
            const color = new THREE.Color();
            color.setHSL(Math.random(), 0.5, 0.5);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const foam = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: 0.5,
            vertexColors: true,
            transparent: true,
            opacity: 0.3,
            blending: THREE.AdditiveBlending
        }));
        
        this.scene.add(foam);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Animate bubbles
        this.bubbles.forEach((bubble, index) => {
            const time = Date.now() * 0.001;
            bubble.bubble.rotation.x += 0.001 * this.speed;
            bubble.bubble.rotation.y += 0.002 * this.speed;
            bubble.particles.rotation.y += 0.003 * this.speed;
            
            // Pulse effect
            const scale = 1 + Math.sin(time + index) * 0.1;
            bubble.bubble.scale.set(scale, scale, scale);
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { this.camera.position.set(0, 500, 1200); this.controls.target.set(0, 0, 0); }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Asteroid Impact Simulation
class AsteroidImpactSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
        this.impactTime = 0;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 3000);
        this.camera.position.set(300, 200, 500);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        this.createPlanet();
        this.createAsteroid();
        this.createImpactEffect();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Asteroid Impact', 'Catastrophic collision between an asteroid and a planet. Large impacts can cause mass extinctions and reshape planetary surfaces.');
    }
    
    createPlanet() {
        const planetGeometry = new THREE.SphereGeometry(100, 64, 64);
        const planetMaterial = new THREE.MeshBasicMaterial({
            color: 0x2244aa,
            wireframe: false
        });
        this.planet = new THREE.Mesh(planetGeometry, planetMaterial);
        this.scene.add(this.planet);
        
        // Atmosphere
        const atmosphereGeometry = new THREE.SphereGeometry(105, 64, 64);
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0x4466ff,
            transparent: true,
            opacity: 0.2
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        this.planet.add(atmosphere);
    }
    
    createAsteroid() {
        const asteroidGeometry = new THREE.DodecahedronGeometry(20, 1);
        const asteroidMaterial = new THREE.MeshBasicMaterial({
            color: 0x888888
        });
        this.asteroid = new THREE.Mesh(asteroidGeometry, asteroidMaterial);
        this.asteroid.position.set(0, 0, 500);
        this.scene.add(this.asteroid);
    }
    
    createImpactEffect() {
        this.debrisParticles = [];
        
        for (let i = 0; i < 5; i++) {
            const particleCount = 1000;
            const geometry = new THREE.BufferGeometry();
            const positions = new Float32Array(particleCount * 3);
            const velocities = [];
            
            for (let j = 0; j < particleCount; j++) {
                positions[j * 3] = 0;
                positions[j * 3 + 1] = 0;
                positions[j * 3 + 2] = 0;
                
                const velocity = new THREE.Vector3(
                    (Math.random() - 0.5) * 10,
                    Math.random() * 10,
                    (Math.random() - 0.5) * 10
                );
                velocities.push(velocity);
            }
            
            geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            
            const particles = new THREE.Points(geometry, new THREE.PointsMaterial({
                color: 0xff6600,
                size: 3,
                blending: THREE.AdditiveBlending
            }));
            
            particles.visible = false;
            this.scene.add(particles);
            this.debrisParticles.push({ mesh: particles, velocities });
        }
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        this.impactTime += this.speed;
        
        // Asteroid approaching
        if (this.impactTime < 100 && this.asteroid) {
            this.asteroid.position.z -= 5 * this.speed;
            this.asteroid.rotation.x += 0.05 * this.speed;
            this.asteroid.rotation.y += 0.03 * this.speed;
        }
        
        // Impact
        if (this.impactTime >= 100 && this.impactTime < 200) {
            this.asteroid.visible = false;
            
            this.debrisParticles.forEach(debris => {
                debris.mesh.visible = true;
                const positions = debris.mesh.geometry.attributes.position.array;
                
                for (let i = 0; i < debris.velocities.length; i++) {
                    const i3 = i * 3;
                    positions[i3] += debris.velocities[i].x * this.speed;
                    positions[i3 + 1] += debris.velocities[i].y * this.speed;
                    positions[i3 + 2] += debris.velocities[i].z * this.speed;
                }
                debris.mesh.geometry.attributes.position.needsUpdate = true;
            });
        }
        
        // Reset
        if (this.impactTime > 200) {
            this.impactTime = 0;
            this.asteroid.visible = true;
            this.asteroid.position.set(0, 0, 500);
            this.debrisParticles.forEach(debris => {
                debris.mesh.visible = false;
                const positions = debris.mesh.geometry.attributes.position.array;
                for (let i = 0; i < positions.length; i++) {
                    positions[i] = 0;
                }
            });
        }
        
        if (this.planet) {
            this.planet.rotation.y += 0.001 * this.speed;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { 
        this.impactTime = 0;
        this.camera.position.set(300, 200, 500);
        this.controls.target.set(0, 0, 0);
    }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Magnetar Simulation  
class MagnetarSimulation {
    constructor(container) {
        this.container = container;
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
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 3000);
        this.camera.position.set(300, 200, 500);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        this.createMagnetar();
        this.createMagneticField();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Magnetar', 'A type of neutron star with an extremely powerful magnetic field - a quadrillion times stronger than Earth\'s. They produce the most intense magnetic fields known in the universe.');
    }
    
    createMagnetar() {
        const magnetarGroup = new THREE.Group();
        
        // Neutron star core
        const coreGeometry = new THREE.SphereGeometry(15, 32, 32);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xff3333,
            emissive: 0xff0000
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        magnetarGroup.add(core);
        
        // Intense glow
        const glowGeometry = new THREE.SphereGeometry(25, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6666,
            transparent: true,
            opacity: 0.5
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        magnetarGroup.add(glow);
        
        this.scene.add(magnetarGroup);
        this.magnetarGroup = magnetarGroup;
    }
    
    createMagneticField() {
        this.fieldLines = [];
        
        // Create intense magnetic field lines
        for (let i = 0; i < 20; i++) {
            const angle = (i / 20) * Math.PI * 2;
            const curvePoints = [];
            
            for (let j = 0; j <= 100; j++) {
                const t = j / 100;
                const radius = 40 + t * 200;
                const height = Math.sin(t * Math.PI) * 150;
                
                curvePoints.push(new THREE.Vector3(
                    Math.cos(angle) * radius,
                    height,
                    Math.sin(angle) * radius
                ));
            }
            
            const curve = new THREE.CatmullRomCurve3(curvePoints);
            const tubeGeometry = new THREE.TubeGeometry(curve, 100, 2, 8, false);
            const tubeMaterial = new THREE.MeshBasicMaterial({
                color: 0xff00ff,
                transparent: true,
                opacity: 0.6
            });
            const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
            this.magnetarGroup.add(tube);
            this.fieldLines.push(tube);
        }
        
        // Add energy bursts
        const burstCount = 1000;
        const burstGeometry = new THREE.BufferGeometry();
        const positions = new Float32Array(burstCount * 3);
        const colors = new Float32Array(burstCount * 3);
        
        for (let i = 0; i < burstCount; i++) {
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            const radius = 30 + Math.random() * 150;
            
            positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
            positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
            positions[i * 3 + 2] = radius * Math.cos(phi);
            
            const color = new THREE.Color();
            color.setHSL(0.8 + Math.random() * 0.2, 1, 0.5);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        burstGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        burstGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        this.bursts = new THREE.Points(burstGeometry, new THREE.PointsMaterial({
            size: 4,
            vertexColors: true,
            blending: THREE.AdditiveBlending
        }));
        
        this.magnetarGroup.add(this.bursts);
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500,
                (Math.random() - 0.5) * 2500
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        this.time += 0.02 * this.speed;
        
        // Rotate magnetar
        if (this.magnetarGroup) {
            this.magnetarGroup.rotation.y += 0.02 * this.speed;
        }
        
        // Pulse field lines
        this.fieldLines.forEach((line, index) => {
            const pulse = 0.4 + Math.sin(this.time + index * 0.5) * 0.2;
            line.material.opacity = pulse;
        });
        
        // Animate bursts
        if (this.bursts) {
            this.bursts.rotation.y += 0.01 * this.speed;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { 
        this.time = 0;
        this.camera.position.set(300, 200, 500);
        this.controls.target.set(0, 0, 0);
    }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}

// Cosmic Strings Simulation
class CosmicStringsSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
    }
    
    init() {
        this.container.innerHTML = '';
        
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);
        
        this.camera = new THREE.PerspectiveCamera(75, this.container.clientWidth / this.container.clientHeight, 0.1, 5000);
        this.camera.position.set(500, 500, 1000);
        
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.2;
        
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        this.createCosmicStrings();
        this.createSpacetimeDistortion();
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Cosmic Strings', 'Hypothetical 1-dimensional topological defects in spacetime. These ultra-thin "cracks" from the early universe could stretch across cosmic distances with immense gravitational effects.');
    }
    
    createCosmicStrings() {
        this.strings = [];
        const stringCount = 8;
        
        for (let s = 0; s < stringCount; s++) {
            const pointCount = 100;
            const curvePoints = [];
            
            // Create a meandering path for the string
            for (let i = 0; i < pointCount; i++) {
                const t = i / pointCount;
                const x = (Math.random() - 0.5) * 1500 + Math.sin(t * Math.PI * 4) * 300;
                const y = (Math.random() - 0.5) * 1500 + Math.cos(t * Math.PI * 3) * 300;
                const z = t * 3000 - 1500;
                
                curvePoints.push(new THREE.Vector3(x, y, z));
            }
            
            const curve = new THREE.CatmullRomCurve3(curvePoints);
            const tubeGeometry = new THREE.TubeGeometry(curve, 200, 3, 8, false);
            const tubeMaterial = new THREE.MeshBasicMaterial({
                color: 0x00ffff,
                emissive: 0x0088ff,
                transparent: true,
                opacity: 0.8
            });
            const tube = new THREE.Mesh(tubeGeometry, tubeMaterial);
            this.scene.add(tube);
            this.strings.push(tube);
            
            // Add energy glow around string
            const glowGeometry = new THREE.TubeGeometry(curve, 200, 8, 8, false);
            const glowMaterial = new THREE.MeshBasicMaterial({
                color: 0x4488ff,
                transparent: true,
                opacity: 0.3
            });
            const glow = new THREE.Mesh(glowGeometry, glowMaterial);
            this.scene.add(glow);
        }
    }
    
    createSpacetimeDistortion() {
        // Create gravitational lensing effects
        const particleCount = 5000;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            positions[i * 3] = (Math.random() - 0.5) * 2000;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 2000;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 2000;
            
            const color = new THREE.Color();
            color.setHSL(0.5, 0.7, 0.5);
            colors[i * 3] = color.r;
            colors[i * 3 + 1] = color.g;
            colors[i * 3 + 2] = color.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        this.distortedSpace = new THREE.Points(geometry, new THREE.PointsMaterial({
            size: 2,
            vertexColors: true,
            transparent: true,
            opacity: 0.4,
            blending: THREE.AdditiveBlending
        }));
        
        this.scene.add(this.distortedSpace);
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsVertices = [];
        for (let i = 0; i < 8000; i++) {
            starsVertices.push(
                (Math.random() - 0.5) * 4000,
                (Math.random() - 0.5) * 4000,
                (Math.random() - 0.5) * 4000
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, new THREE.PointsMaterial({ color: 0xffffff, size: 1 }));
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Strings vibrate slightly
        this.strings.forEach((string, index) => {
            string.rotation.z += 0.0005 * this.speed * (index % 2 === 0 ? 1 : -1);
        });
        
        // Distorted space particles
        if (this.distortedSpace) {
            this.distortedSpace.rotation.y += 0.0005 * this.speed;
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
    
    setSpeed(speed) { this.speed = speed; }
    setScale(scale) { this.camera.position.multiplyScalar(2 - scale); }
    play() { this.isPlaying = true; this.animate(); }
    pause() { this.isPlaying = false; if (this.animationId) cancelAnimationFrame(this.animationId); }
    reset() { this.camera.position.set(500, 500, 1000); this.controls.target.set(0, 0, 0); }
    dispose() { this.pause(); if (this.renderer) this.renderer.dispose(); if (this.container) this.container.innerHTML = ''; }
}
