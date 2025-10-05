// Black Hole Simulation
class BlackHoleSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.blackHole = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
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
            3000
        );
        this.camera.position.set(200, 200, 300);
        
        // Setup renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        // Setup controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.3;
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0x404040, 0.3);
        this.scene.add(ambientLight);
        
        // Create black hole
        this.createBlackHole();
        
        // Create accretion disk
        this.createAccretionDisk();
        
        // Create relativistic jets
        this.createJets();
        
        // Create gravitational lensing effect
        this.createLensingStars();
        
        // Create event horizon
        this.createEventHorizon();
        
        // Create background
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Black Hole', 'A supermassive black hole with an accretion disk. Matter spirals inward at near light speed, heating up and emitting X-rays. The event horizon marks the point of no return.');
    }
    
    createBlackHole() {
        // Create the black hole sphere (event horizon visualization)
        const bhGeometry = new THREE.SphereGeometry(30, 64, 64);
        const bhMaterial = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 1
        });
        
        this.blackHole = new THREE.Mesh(bhGeometry, bhMaterial);
        this.scene.add(this.blackHole);
        
        // Add shadow sphere for depth
        const shadowGeometry = new THREE.SphereGeometry(35, 32, 32);
        const shadowMaterial = new THREE.MeshBasicMaterial({
            color: 0x000000,
            transparent: true,
            opacity: 0.5,
            side: THREE.BackSide
        });
        const shadow = new THREE.Mesh(shadowGeometry, shadowMaterial);
        this.blackHole.add(shadow);
    }
    
    createEventHorizon() {
        // Create glowing event horizon boundary
        const horizonGeometry = new THREE.SphereGeometry(31, 64, 64);
        const horizonMaterial = new THREE.MeshBasicMaterial({
            color: 0xff4500,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        const horizon = new THREE.Mesh(horizonGeometry, horizonMaterial);
        this.blackHole.add(horizon);
        this.eventHorizon = horizon;
    }
    
    createAccretionDisk() {
        this.accretionDiskParticles = [];
        const particleCount = 5000;
        
        // Create particle system for accretion disk
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        const colors = new Float32Array(particleCount * 3);
        const sizes = new Float32Array(particleCount);
        
        const colorInner = new THREE.Color(0xffffff);
        const colorMiddle = new THREE.Color(0xff6600);
        const colorOuter = new THREE.Color(0xff0000);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            
            // Create spiral pattern
            const angle = Math.random() * Math.PI * 2;
            const radius = 40 + Math.random() * 150;
            const height = (Math.random() - 0.5) * 15 * (1 - radius / 190);
            
            positions[i3] = Math.cos(angle) * radius;
            positions[i3 + 1] = height;
            positions[i3 + 2] = Math.sin(angle) * radius;
            
            // Color based on distance (hotter closer to black hole)
            const normalizedRadius = (radius - 40) / 150;
            let color;
            if (normalizedRadius < 0.3) {
                color = colorInner.clone().lerp(colorMiddle, normalizedRadius / 0.3);
            } else {
                color = colorMiddle.clone().lerp(colorOuter, (normalizedRadius - 0.3) / 0.7);
            }
            
            colors[i3] = color.r;
            colors[i3 + 1] = color.g;
            colors[i3 + 2] = color.b;
            
            sizes[i] = Math.random() * 2 + 1;
            
            // Store particle data for animation
            this.accretionDiskParticles.push({
                angle: angle,
                radius: radius,
                speed: 0.02 / (radius * 0.01)
            });
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        geometry.setAttribute('size', new THREE.BufferAttribute(sizes, 1));
        
        const material = new THREE.PointsMaterial({
            size: 2,
            sizeAttenuation: true,
            vertexColors: true,
            blending: THREE.AdditiveBlending,
            transparent: true,
            opacity: 0.8
        });
        
        this.accretionDisk = new THREE.Points(geometry, material);
        this.scene.add(this.accretionDisk);
    }
    
    createJets() {
        // Create relativistic jets shooting from poles
        const jetGeometry = new THREE.CylinderGeometry(2, 15, 300, 32);
        const jetMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.4,
            side: THREE.DoubleSide
        });
        
        // Top jet
        const topJet = new THREE.Mesh(jetGeometry, jetMaterial);
        topJet.position.y = 180;
        this.scene.add(topJet);
        
        // Bottom jet
        const bottomJet = new THREE.Mesh(jetGeometry, jetMaterial);
        bottomJet.position.y = -180;
        this.scene.add(bottomJet);
        
        // Add glow to jets
        const glowGeometry = new THREE.CylinderGeometry(4, 20, 300, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x4da6ff,
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide
        });
        
        const topGlow = new THREE.Mesh(glowGeometry, glowMaterial);
        topJet.add(topGlow);
        
        const bottomGlow = new THREE.Mesh(glowGeometry, glowMaterial);
        bottomJet.add(bottomGlow);
        
        this.jets = [topJet, bottomJet];
        
        // Create particle streams in jets
        this.createJetParticles(topJet, 1);
        this.createJetParticles(bottomJet, -1);
    }
    
    createJetParticles(jet, direction) {
        const particleCount = 500;
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(particleCount * 3);
        
        for (let i = 0; i < particleCount; i++) {
            const i3 = i * 3;
            const height = Math.random() * 150 * direction;
            const radius = Math.random() * 10;
            const angle = Math.random() * Math.PI * 2;
            
            positions[i3] = Math.cos(angle) * radius;
            positions[i3 + 1] = height;
            positions[i3 + 2] = Math.sin(angle) * radius;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        
        const material = new THREE.PointsMaterial({
            color: 0x00ffff,
            size: 2,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending
        });
        
        const particles = new THREE.Points(geometry, material);
        jet.add(particles);
    }
    
    createLensingStars() {
        // Create stars that will appear lensed by gravity
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 3,
            transparent: true,
            opacity: 0.8
        });
        
        const starsVertices = [];
        for (let i = 0; i < 2000; i++) {
            const x = (Math.random() - 0.5) * 1000;
            const y = (Math.random() - 0.5) * 1000;
            const z = (Math.random() - 0.5) * 1000;
            
            // Don't place stars too close to black hole
            if (Math.sqrt(x*x + y*y + z*z) > 200) {
                starsVertices.push(x, y, z);
            }
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starField);
    }
    
    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1,
            transparent: true,
            opacity: 0.5
        });
        
        const starsVertices = [];
        for (let i = 0; i < 5000; i++) {
            const x = (Math.random() - 0.5) * 2500;
            const y = (Math.random() - 0.5) * 2500;
            const z = (Math.random() - 0.5) * 2500;
            starsVertices.push(x, y, z);
        }
        
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starsVertices, 3));
        const starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(starField);
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Rotate black hole slightly
        if (this.blackHole) {
            this.blackHole.rotation.y += 0.001 * this.speed;
        }
        
        // Pulse event horizon
        if (this.eventHorizon) {
            const scale = 1 + Math.sin(Date.now() * 0.001) * 0.05;
            this.eventHorizon.scale.set(scale, scale, scale);
        }
        
        // Rotate accretion disk
        if (this.accretionDisk) {
            this.accretionDisk.rotation.y += 0.002 * this.speed;
            
            // Animate individual particles spiraling inward
            const positions = this.accretionDisk.geometry.attributes.position.array;
            for (let i = 0; i < this.accretionDiskParticles.length; i++) {
                const particle = this.accretionDiskParticles[i];
                particle.angle += particle.speed * this.speed;
                particle.radius -= 0.02 * this.speed;
                
                // Reset particle if it falls into black hole
                if (particle.radius < 35) {
                    particle.radius = 190;
                    particle.angle = Math.random() * Math.PI * 2;
                }
                
                const i3 = i * 3;
                positions[i3] = Math.cos(particle.angle) * particle.radius;
                positions[i3 + 2] = Math.sin(particle.angle) * particle.radius;
            }
            this.accretionDisk.geometry.attributes.position.needsUpdate = true;
        }
        
        // Animate jets
        if (this.jets) {
            this.jets.forEach(jet => {
                jet.rotation.y += 0.005 * this.speed;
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
        this.camera.position.set(200, 200, 300);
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
