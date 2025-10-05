// Earth Simulation
class EarthSimulation {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.controls = null;
        this.animationId = null;
        this.isPlaying = true;
        this.speed = 1;
        this.baseRotationSpeed = 0.0025;
        this.baseCloudSpeed = 0.0035;
        this.baseMoonSpeed = 0.0008;
        this.baseCameraDistance = 480;
        this.moonAngle = 0;
        this.resizeHandler = null;
        this.textures = {};
    }

    init() {
        if (!this.container) return;
        this.container.innerHTML = '';

        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x000000);

        this.camera = new THREE.PerspectiveCamera(
            75,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            4000
        );
        this.camera.position.set(180, 140, this.baseCameraDistance);

        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setPixelRatio(window.devicePixelRatio || 1);
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    this.renderer.outputEncoding = THREE.sRGBEncoding;
        this.container.appendChild(this.renderer.domElement);

        this.controls = new THREE.OrbitControls(this.camera, this.renderer.domElement);
        this.controls.enableDamping = true;
        this.controls.dampingFactor = 0.05;
        this.controls.minDistance = 160;
        this.controls.maxDistance = 1200;
        this.controls.target.set(0, 0, 0);

        const ambientLight = new THREE.AmbientLight(0x3f4c6b, 0.35);
        this.scene.add(ambientLight);

        this.sunLight = new THREE.DirectionalLight(0xffffff, 1.4);
        this.sunLight.position.set(1000, 200, 400);
        this.scene.add(this.sunLight);

        const backLight = new THREE.DirectionalLight(0x3355ff, 0.25);
        backLight.position.set(-800, -200, -600);
        this.scene.add(backLight);

        this.earthGroup = new THREE.Group();
        this.earthGroup.rotation.z = THREE.MathUtils.degToRad(23.5);
        this.scene.add(this.earthGroup);

        this.createEarthBody();
        this.createAtmosphere();
        this.createStarfield();
        this.createOrbitRing();
        this.createMoon();
        this.createCityMarkers();

        this.loadTextures();

        this.resizeHandler = () => this.onWindowResize();
        window.addEventListener('resize', this.resizeHandler);

        updateInfoPanel(
            'Planet Earth',
            'Our home world rendered with layered textures: realistic continents, dynamic clouds, night-side city lights, and a moon in orbit. Adjust the camera to inspect the atmosphere, weather systems, and satellite paths.'
        );

        const status = document.getElementById('sim-status');
        if (status) status.textContent = 'Earth Simulation';
        this.updateObjectCount();
    }

    createEarthBody() {
        const geometry = new THREE.SphereGeometry(100, 128, 128);
        const material = new THREE.MeshPhongMaterial({
            color: 0x1f3753,
            shininess: 15,
            specular: 0x335b8f
        });
        this.earthMesh = new THREE.Mesh(geometry, material);
        this.earthGroup.add(this.earthMesh);

        const cityGeometry = new THREE.SphereGeometry(100.2, 128, 128);
        const cityMaterial = new THREE.MeshBasicMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.0
        });
        this.cityLightsMesh = new THREE.Mesh(cityGeometry, cityMaterial);
        this.earthGroup.add(this.cityLightsMesh);

        const cloudGeometry = new THREE.SphereGeometry(102, 128, 128);
        const cloudMaterial = new THREE.MeshLambertMaterial({
            color: 0xffffff,
            transparent: true,
            opacity: 0.0,
            depthWrite: false
        });
        this.cloudMesh = new THREE.Mesh(cloudGeometry, cloudMaterial);
        this.earthGroup.add(this.cloudMesh);
    }

    createAtmosphere() {
        const atmoGeometry = new THREE.SphereGeometry(107, 64, 64);
        const atmoMaterial = new THREE.MeshPhongMaterial({
            color: 0x2b77ff,
            transparent: true,
            opacity: 0.12,
            side: THREE.BackSide,
            blending: THREE.AdditiveBlending
        });
        this.atmosphereMesh = new THREE.Mesh(atmoGeometry, atmoMaterial);
        this.scene.add(this.atmosphereMesh);

        const glowGeometry = new THREE.SphereGeometry(112, 64, 64);
        const glowMaterial = new THREE.MeshBasicMaterial({
            color: 0x1c8cff,
            transparent: true,
            opacity: 0.12,
            blending: THREE.AdditiveBlending,
            side: THREE.BackSide,
            depthWrite: false
        });
        this.glowMesh = new THREE.Mesh(glowGeometry, glowMaterial);
        this.scene.add(this.glowMesh);
    }

    createStarfield() {
        const starsGeometry = new THREE.BufferGeometry();
        const starVertices = [];
        for (let i = 0; i < 8000; i++) {
            const radius = THREE.MathUtils.randFloat(600, 3000);
            const theta = Math.random() * Math.PI * 2;
            const phi = Math.acos(2 * Math.random() - 1);
            starVertices.push(
                radius * Math.sin(phi) * Math.cos(theta),
                radius * Math.sin(phi) * Math.sin(theta),
                radius * Math.cos(phi)
            );
        }
        starsGeometry.setAttribute('position', new THREE.Float32BufferAttribute(starVertices, 3));
        const starsMaterial = new THREE.PointsMaterial({
            color: 0xffffff,
            size: 1.2,
            transparent: true,
            opacity: 0.7
        });
        this.starField = new THREE.Points(starsGeometry, starsMaterial);
        this.scene.add(this.starField);
    }

    createOrbitRing() {
        const orbitGeometry = new THREE.RingGeometry(380, 382, 256);
        const orbitMaterial = new THREE.MeshBasicMaterial({
            color: 0x4a9eff,
            side: THREE.DoubleSide,
            transparent: true,
            opacity: 0.25
        });
        this.orbitRing = new THREE.Mesh(orbitGeometry, orbitMaterial);
        this.orbitRing.rotation.x = Math.PI / 2;
        this.scene.add(this.orbitRing);
    }

    createMoon() {
        this.moonOrbitRadius = 360;
        this.moonGroup = new THREE.Group();
        this.scene.add(this.moonGroup);

        const moonGeometry = new THREE.SphereGeometry(27, 64, 64);
        const moonMaterial = new THREE.MeshStandardMaterial({
            color: 0xdddddd,
            roughness: 0.9,
            metalness: 0.05
        });
        this.moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
        this.moonMesh.position.set(this.moonOrbitRadius, 0, 0);
        this.moonGroup.add(this.moonMesh);

        const moonLight = new THREE.PointLight(0xffffff, 0.25, 0, 2);
        this.moonMesh.add(moonLight);
    }

    createCityMarkers() {
        const markerGeometry = new THREE.BufferGeometry();
        const positions = [];
        const colors = [];

        const majorCities = [
            { name: 'New York', lat: 40.7128, lon: -74.0060 },
            { name: 'London', lat: 51.5074, lon: -0.1278 },
            { name: 'Tokyo', lat: 35.6895, lon: 139.6917 },
            { name: 'Sydney', lat: -33.8688, lon: 151.2093 },
            { name: 'Cairo', lat: 30.0444, lon: 31.2357 },
            { name: 'São Paulo', lat: -23.5505, lon: -46.6333 },
            { name: 'Johannesburg', lat: -26.2041, lon: 28.0473 },
            { name: 'Moscow', lat: 55.7558, lon: 37.6176 }
        ];

        majorCities.forEach(city => {
            const position = this.latLongToVector3(city.lat, city.lon, 103);
            positions.push(position.x, position.y, position.z);
            const color = new THREE.Color(0xffd966);
            colors.push(color.r, color.g, color.b);
        });

        markerGeometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
        markerGeometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));

        const markerMaterial = new THREE.PointsMaterial({
            size: 5,
            vertexColors: true,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending
        });

        this.cityMarkers = new THREE.Points(markerGeometry, markerMaterial);
        this.earthGroup.add(this.cityMarkers);
    }

    loadTextures() {
        const loader = new THREE.TextureLoader();
        loader.setCrossOrigin('anonymous');

        const textureMap = {
            day: 'https://raw.githubusercontent.com/turban/webgl-earth/master/tex/earth-day.jpg',
            night: 'https://raw.githubusercontent.com/turban/webgl-earth/master/tex/earth-night.jpg',
            clouds: 'https://raw.githubusercontent.com/turban/webgl-earth/master/tex/earth-clouds.png',
            specular: 'https://raw.githubusercontent.com/turban/webgl-earth/master/tex/earth-specular.jpg',
            bump: 'https://raw.githubusercontent.com/turban/webgl-earth/master/tex/earth-topology.png'
        };

        const promises = Object.entries(textureMap).map(([key, url]) => {
            return new Promise((resolve, reject) => {
                loader.load(
                    url,
                    texture => {
                        texture.encoding = THREE.sRGBEncoding;
                        if (key === 'clouds') {
                            texture.encoding = THREE.LinearEncoding;
                        }
                        texture.anisotropy = 8;
                        this.textures[key] = texture;
                        resolve();
                    },
                    undefined,
                    err => reject(err)
                );
            });
        });

        Promise.all(promises)
            .then(() => this.applyTextures())
            .catch(() => {
                console.warn('Unable to load one or more Earth textures. Falling back to base material.');
            });
    }

    applyTextures() {
        if (this.textures.day) {
            this.earthMesh.material.map = this.textures.day;
            this.earthMesh.material.needsUpdate = true;
        }
        if (this.textures.specular) {
            this.earthMesh.material.specularMap = this.textures.specular;
        }
        if (this.textures.bump) {
            this.earthMesh.material.bumpMap = this.textures.bump;
            this.earthMesh.material.bumpScale = 2;
        }
        if (this.textures.night) {
            this.cityLightsMesh.material.map = this.textures.night;
            this.cityLightsMesh.material.opacity = 0.7;
        }
        if (this.textures.clouds) {
            this.cloudMesh.material.map = this.textures.clouds;
            this.cloudMesh.material.opacity = 0.65;
        }
    }

    latLongToVector3(lat, lon, radius) {
        const phi = (90 - lat) * (Math.PI / 180);
        const theta = (lon + 180) * (Math.PI / 180);

        return new THREE.Vector3(
            -radius * Math.sin(phi) * Math.cos(theta),
            radius * Math.cos(phi),
            radius * Math.sin(phi) * Math.sin(theta)
        );
    }

    animate() {
        if (!this.isPlaying) return;
        this.animationId = requestAnimationFrame(() => this.animate());

        if (this.earthMesh) {
            this.earthMesh.rotation.y += this.baseRotationSpeed * this.speed;
        }
        if (this.cloudMesh) {
            this.cloudMesh.rotation.y += this.baseCloudSpeed * this.speed;
        }
        if (this.cityLightsMesh) {
            this.cityLightsMesh.rotation.y += this.baseRotationSpeed * this.speed;
        }
        if (this.cityMarkers) {
            this.cityMarkers.rotation.y += this.baseRotationSpeed * this.speed;
        }

        this.moonAngle += this.baseMoonSpeed * this.speed;
        if (this.moonMesh) {
            const x = Math.cos(this.moonAngle) * this.moonOrbitRadius;
            const z = Math.sin(this.moonAngle) * this.moonOrbitRadius;
            this.moonMesh.position.set(x, 0, z);
            this.moonGroup.lookAt(this.earthGroup.position);
        }

        if (this.starField) {
            this.starField.rotation.y += 0.0001 * this.speed;
        }

        this.controls.update();
        this.renderer.render(this.scene, this.camera);
    }

    updateObjectCount() {
        const objectCount = document.getElementById('object-count');
        if (objectCount) {
            objectCount.textContent = this.scene ? this.scene.children.length : '-';
        }
    }

    onWindowResize() {
        if (!this.container || !this.camera || !this.renderer) return;
        if (this.container.clientWidth === 0 || this.container.clientHeight === 0) return;
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    setSpeed(speed) {
        this.speed = speed;
    }

    setScale(scale) {
        if (!this.camera) return;
        const clamped = THREE.MathUtils.clamp(scale, 0.3, 2.5);
        const distance = THREE.MathUtils.clamp(this.baseCameraDistance / clamped, 160, 1000);
        const direction = this.camera.position.clone().sub(this.controls.target).normalize();
        this.camera.position.copy(direction.multiplyScalar(distance).add(this.controls.target));
    }

    play() {
        if (this.isPlaying) return;
        this.isPlaying = true;
        this.animate();
    }

    pause() {
        this.isPlaying = false;
        if (this.animationId) {
            cancelAnimationFrame(this.animationId);
            this.animationId = null;
        }
    }

    reset() {
        this.pause();
        this.camera.position.set(180, 140, this.baseCameraDistance);
        this.controls.target.set(0, 0, 0);
        this.controls.update();
        this.earthMesh.rotation.y = 0;
        this.cloudMesh.rotation.y = 0;
        this.cityLightsMesh.rotation.y = 0;
        this.cityMarkers.rotation.y = 0;
        this.moonAngle = 0;
        this.isPlaying = true;
        this.animate();
    }

    dispose() {
        this.pause();
        if (this.resizeHandler) {
            window.removeEventListener('resize', this.resizeHandler);
        }
        if (this.renderer) {
            this.renderer.dispose();
        }
        if (this.container) {
            this.container.innerHTML = '';
        }
        Object.values(this.textures).forEach(texture => texture.dispose());
        this.textures = {};
    }
}
