// Stars and Nebulae Simulation
class StarsSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.stars = [];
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
        this.camera.position.set(0, 200, 500);
        
        // Setup renderer
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.container.appendChild(this.renderer.domElement);
        
        // Setup controls
        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.autoRotate = true;
        this.controls.autoRotateSpeed = 0.2;
        
        // Add lights
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
        this.scene.add(ambientLight);
        
        // Create different types of stars
        this.createMainSequenceStar();
        this.createRedGiant();
        this.createBlueGiant();
        this.createNeutronStar();
        this.createWhiteDwarf();
        
        // Create nebulae
        this.createPlanetaryNebula();
        this.createEmissionNebula();
        this.createDarkNebula();
        
        // Create binary star system
        this.createBinarySystem();
        
        // Background stars
        this.createStarfield();
        
        window.addEventListener('resize', () => this.onWindowResize());
        
        updateInfoPanel('Stars & Nebulae', 'Different types of stars at various stages of stellar evolution, surrounded by colorful nebulae - the birthplaces and graveyards of stars.');
    }
    
    createMainSequenceStar() {
        // Sun-like yellow star
        const geometry = new THREE.SphereGeometry(25, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffd700,
            emissive: 0xffd700,
            emissiveIntensity: 1
        });
        const star = new THREE.Mesh(geometry, material);
        star.position.set(-200, 0, 0);
        
        // Add corona
        const coronaGeometry = new THREE.SphereGeometry(30, 32, 32);
        const coronaMaterial = new THREE.MeshBasicMaterial({
            color: 0xffaa00,
            transparent: true,
            opacity: 0.3,
            side: THREE.BackSide
        });
        const corona = new THREE.Mesh(coronaGeometry, coronaMaterial);
        star.add(corona);
        
        // Add solar flares
        this.addFlares(star, 0xffd700);
        
        this.scene.add(star);
        this.stars.push({ mesh: star, type: 'main-sequence', rotation: 0.001 });
    }
    
    createRedGiant() {
        // Large red star
        const geometry = new THREE.SphereGeometry(60, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff4500,
            emissive: 0xff4500,
            emissiveIntensity: 0.8
        });
        const star = new THREE.Mesh(geometry, material);
        star.position.set(250, 100, -200);
        
        // Add atmosphere
        const atmosphereGeometry = new THREE.SphereGeometry(70, 32, 32);
        const atmosphereMaterial = new THREE.MeshBasicMaterial({
            color: 0xff6347,
            transparent: true,
            opacity: 0.2,
            side: THREE.BackSide
        });
        const atmosphere = new THREE.Mesh(atmosphereGeometry, atmosphereMaterial);
        star.add(atmosphere);
        
        this.scene.add(star);
        this.stars.push({ mesh: star, type: 'red-giant', rotation: 0.0005 });
    }
    
    createBlueGiant() {
        // Hot blue star
        const geometry = new THREE.SphereGeometry(35, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0x4169e1,
            emissive: 0x4169e1,
            emissiveIntensity: 1.2
        });
        const star = new THREE.Mesh(geometry, material);
        star.position.set(200, -100, 200);
        
        // Intense glow
        const glowGeometry = new THREE.SphereGeometry(45, 32, 32);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x00bfff,
            transparent: true,
            opacity: 0.4,
            side: THREE.BackSide
        });
        const glow = new THREE.Mesh(glowGeometry, glowMaterial);
        star.add(glow);
        
        this.addFlares(star, 0x00bfff);
        
        this.scene.add(star);
        this.stars.push({ mesh: star, type: 'blue-giant', rotation: 0.002 });
    }
    
    createNeutronStar() {
        // Small, dense neutron star with magnetic field
        const geometry = new THREE.SphereGeometry(8, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xcccccc,
            emissive: 0x00ffff,
            emissiveIntensity: 0.8
        });
        const star = new THREE.Mesh(geometry, material);
        star.position.set(-100, -150, 150);
        
        // Add magnetic field lines
        this.addMagneticField(star);
        
        // Add pulsar beams
        this.addPulsarBeams(star);
        
        this.scene.add(star);
        this.stars.push({ mesh: star, type: 'neutron-star', rotation: 0.05 });
    }
    
    createWhiteDwarf() {
        // Small white hot star
        const geometry = new THREE.SphereGeometry(12, 32, 32);
        const material = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            emissive: 0xffffff,
            emissiveIntensity: 1
        });
        const star = new THREE.Mesh(geometry, material);
        star.position.set(100, 50, -100);
        
        this.scene.add(star);
        this.stars.push({ mesh: star, type: 'white-dwarf', rotation: 0.003 });
    }
    
    createBinarySystem() {
        // Two stars orbiting each other
        const group = new THREE.Group();
        
        const star1Geometry = new THREE.SphereGeometry(20, 32, 32);
        const star1Material = new THREE.MeshBasicMaterial({
            color: 0xffa500,
            emissive: 0xffa500
        });
        const star1 = new THREE.Mesh(star1Geometry, star1Material);
        star1.position.x = 50;
        
        const star2Geometry = new THREE.SphereGeometry(15, 32, 32);
        const star2Material = new THREE.MeshBasicMaterial({
            color: 0xff6347,
            emissive: 0xff6347
        });
        const star2 = new THREE.Mesh(star2Geometry, star2Material);
        star2.position.x = -50;
        
        group.add(star1);
        group.add(star2);
        group.position.set(-300, 200, -300);
        
        // Add connecting material stream
        const streamCurve = new THREE.QuadraticBezierCurve3(
            new THREE.Vector3(50, 0, 0),
            new THREE.Vector3(0, 20, 0),
            new THREE.Vector3(-50, 0, 0)
        );
        const streamPoints = streamCurve.getPoints(50);
        const streamGeometry = new THREE.BufferGeometry().setFromPoints(streamPoints);
        const streamMaterial = new THREE.LineBasicMaterial({
            color: 0xff6600,
            transparent: true,
            opacity: 0.6
        });
        const stream = new THREE.Line(streamGeometry, streamMaterial);
        group.add(stream);
        
        this.scene.add(group);
        this.stars.push({ mesh: group, type: 'binary', rotation: 0.005 });
    }
    
    createPlanetaryNebula() {
        // Shell of expelled stellar material
        const group = new THREE.Group();
        
        // Outer shell
        const outerGeometry = new THREE.SphereGeometry(80, 32, 32);
        const outerMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ff00,
            transparent: true,
            opacity: 0.3,
            side: THREE.DoubleSide,
            wireframe: true
        });
        const outer = new THREE.Mesh(outerGeometry, outerMaterial);
        
        // Inner shell
        const innerGeometry = new THREE.SphereGeometry(60, 32, 32);
        const innerMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.2,
            side: THREE.DoubleSide
        });
        const inner = new THREE.Mesh(innerGeometry, innerMaterial);
        
        // Central white dwarf
        const coreGeometry = new THREE.SphereGeometry(5, 16, 16);
        const coreMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            emissive: 0xffffff
        });
        const core = new THREE.Mesh(coreGeometry, coreMaterial);
        
        group.add(outer);
        group.add(inner);
        group.add(core);
        group.position.set(0, -200, -400);
        
        this.scene.add(group);
        this.stars.push({ mesh: group, type: 'planetary-nebula', rotation: 0.001 });
    }
    
    createEmissionNebula() {
        // Colorful star-forming region
        const geometry = new THREE.SphereGeometry(120, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: 0xff1493,
            transparent: true,
            opacity: 0.15,
            side: THREE.DoubleSide
        });
        const nebula = new THREE.Mesh(geometry, material);
        nebula.position.set(400, 0, 0);
        
        // Add young stars within
        for (let i = 0; i < 20; i++) {
            const starGeometry = new THREE.SphereGeometry(3, 8, 8);
            const starMaterial = new THREE.MeshBasicMaterial({
                color: 0x00bfff,
                emissive: 0x00bfff
            });
            const youngStar = new THREE.Mesh(starGeometry, starMaterial);
            youngStar.position.set(
                (Math.random() - 0.5) * 200,
                (Math.random() - 0.5) * 200,
                (Math.random() - 0.5) * 200
            );
            nebula.add(youngStar);
        }
        
        this.scene.add(nebula);
        this.stars.push({ mesh: nebula, type: 'emission-nebula', rotation: 0.0002 });
    }
    
    createDarkNebula() {
        // Dark dust cloud blocking background light
        const geometry = new THREE.SphereGeometry(100, 16, 16);
        const material = new THREE.MeshBasicMaterial({
            color: 0x1a1a1a,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide
        });
        const nebula = new THREE.Mesh(geometry, material);
        nebula.position.set(-400, 150, -300);
        
        this.scene.add(nebula);
        this.stars.push({ mesh: nebula, type: 'dark-nebula', rotation: 0.0001 });
    }
    
    addFlares(star, color) {
        // Add solar flare effects
        for (let i = 0; i < 8; i++) {
            const flareGeometry = new THREE.SphereGeometry(5, 8, 8);
            const flareMaterial = new THREE.MeshBasicMaterial({
                color: color,
                transparent: true,
                opacity: 0.6
            });
            const flare = new THREE.Mesh(flareGeometry, flareMaterial);
            const angle = (i / 8) * Math.PI * 2;
            const radius = 28;
            flare.position.set(
                Math.cos(angle) * radius,
                (Math.random() - 0.5) * 10,
                Math.sin(angle) * radius
            );
            star.add(flare);
        }
    }
    
    addMagneticField(star) {
        // Add magnetic field visualization
        const fieldCurve = new THREE.EllipseCurve(0, 0, 30, 20, 0, Math.PI * 2, false, 0);
        const points = fieldCurve.getPoints(50);
        const geometry = new THREE.BufferGeometry().setFromPoints(points);
        const material = new THREE.LineBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.5
        });
        const field = new THREE.Line(geometry, material);
        field.rotation.x = Math.PI / 2;
        star.add(field);
    }
    
    addPulsarBeams(star) {
        // Add rotating beams from pulsar
        const beamGeometry = new THREE.CylinderGeometry(1, 3, 100, 8);
        const beamMaterial = new THREE.MeshBasicMaterial({
            color: 0x00ffff,
            transparent: true,
            opacity: 0.5
        });
        const beam1 = new THREE.Mesh(beamGeometry, beamMaterial);
        beam1.position.y = 50;
        const beam2 = new THREE.Mesh(beamGeometry, beamMaterial);
        beam2.position.y = -50;
        star.add(beam1);
        star.add(beam2);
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
        for (let i = 0; i < 8000; i++) {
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
        
        // Rotate all stellar objects
        this.stars.forEach(star => {
            star.mesh.rotation.y += star.rotation * this.speed;
            
            // Pulse effect for some objects
            if (star.type === 'neutron-star') {
                const scale = 1 + Math.sin(Date.now() * 0.01) * 0.1;
                star.mesh.scale.set(scale, scale, scale);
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
        this.camera.position.set(0, 200, 500);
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
