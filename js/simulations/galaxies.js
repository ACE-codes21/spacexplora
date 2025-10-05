// Galaxy Simulation
class GalaxySimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.galaxy = null;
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
            5000
        );
        this.camera.position.set(0, 500, 800);
        
        // Setup renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        // Setup controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.5;
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
        this.scene.add(ambientLight);
        
        // Create spiral galaxy
        this.createSpiralGalaxy();
        
        // Create galactic core
        this.createGalacticCore();
        
        // Create background stars
        this.createBackgroundStars();
        
        // Add nebulae
        this.createNebulae();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Spiral Galaxy', 'A spiral galaxy with billions of stars rotating around a supermassive black hole at its center. Notice the spiral arms formed by density waves.');
    }
    
    createSpiralGalaxy() {
        const galaxyGroup = new THREE.Group();
        const parameters = {
            count: 100000,
            size: 0.01,
            radius: 500,
            branches: 4,
            spin: 1,
            randomness: 0.5,
            randomnessPower: 3,
            insideColor: 0xff6030,
            outsideColor: 0x1b3984
        };
        
        const geometry = new THREE.BufferGeometry();
        const positions = new Float32Array(parameters.count * 3);
        const colors = new Float32Array(parameters.count * 3);
        
        const colorInside = new THREE.Color(parameters.insideColor);
        const colorOutside = new THREE.Color(parameters.outsideColor);
        
        for (let i = 0; i < parameters.count; i++) {
            const i3 = i * 3;
            
            // Position
            const radius = Math.random() * parameters.radius;
            const spinAngle = radius * parameters.spin;
            const branchAngle = (i % parameters.branches) / parameters.branches * Math.PI * 2;
            
            const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
            const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius * 0.3;
            const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
            
            positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
            positions[i3 + 1] = randomY;
            positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;
            
            // Color
            const mixedColor = colorInside.clone();
            mixedColor.lerp(colorOutside, radius / parameters.radius);
            
            colors[i3] = mixedColor.r;
            colors[i3 + 1] = mixedColor.g;
            colors[i3 + 2] = mixedColor.b;
        }
        
        geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
        
        const material = new THREE.PointsMaterial({
            size: parameters.size,
            sizeAttenuation: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            vertexColors: true
        });
        
        this.galaxy = new THREE.Points(geometry, material);
        galaxyGroup.add(this.galaxy);
        
        this.scene.add(galaxyGroup);
        this.galaxyGroup = galaxyGroup;
    }
    
    createGalacticCore() {
        // Create bright galactic center
        const coreGeometry = new THREE.SphereGeometry(20, 32, 32);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xffff00,
            transparent: true,
            opacity: 0.8
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        
        // Add glow effect
        const glowGeometry = new THREE.SphereGeometry(30, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0xffa500,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        core.add(glow);
        
        // Add accretion disk
        const diskGeometry = new THREE.RingGeometry(25, 50, 64);
        const diskMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        const disk = new THREE.Mesh(diskGeometry, diskMaterial);
        disk.rotation.x = Math.PI / 2;
        core.add(disk);
        
        this.scene.add(core);
        this.core = core;
    }
    
    createBackgroundStars() {
        const starsGeometry = new THREE.BufferGeometry();
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 2,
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
    
    createNebulae() {
        // Create colorful nebula clouds
        const nebulaColors = [0xff1493, 0x00ffff, 0x9400d3, 0xff4500];
        
        for (let i = 0; i < 8; i++) {
            const size = Math.random() * 100 + 50;
            const geometry = new THREE.SphereGeometry(size, 16, 16);
            const material = new THREE.MeshBasicMaterial({
                color: nebulaColors[Math.floor(Math.random() * nebulaColors.length)],
                transparent: true,
                opacity: 0.15,
                side: THREE.BackSide
            });
            const nebula = new THREE.Mesh(geometry, material);
            
            const angle = Math.random() * Math.PI * 2;
            const distance = Math.random() * 400 + 200;
            nebula.position.x = Math.cos(angle) * distance;
            nebula.position.z = Math.sin(angle) * distance;
            nebula.position.y = (Math.random() - 0.5) * 100;
            
            this.scene.add(nebula);
        }
    }
    
    animate() {
        if (!this.isPlaying) return;
        
        this.animationId = requestAnimationFrame(() => this.animate());
        
        // Rotate galaxy
        if (this.galaxyGroup) {
            this.galaxyGroup.rotation.y += 0.0002 * this.speed;
        }
        
        // Rotate galactic core
        if (this.core) {
            this.core.rotation.y += 0.001 * this.speed;
            this.core.children[1].rotation.z += 0.002 * this.speed; // Accretion disk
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
        this.camera.position.set(0, 500, 800);
        this.controls.target.set(0, 0, 0);
        if (this.galaxyGroup) {
            this.galaxyGroup.rotation.set(0, 0, 0);
        }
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
