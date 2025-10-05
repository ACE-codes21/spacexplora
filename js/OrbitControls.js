// OrbitControls for Three.js camera manipulation
(function() {
    THREE.OrbitControls = function(object, domElement) {
        this.object = object;
        this.domElement = domElement !== undefined ? domElement : document;
        
        this.enabled = true;
        this.target = new THREE.Vector3();
        
        this.minDistance = 0;
        this.maxDistance = Infinity;
        
        this.minZoom = 0;
        this.maxDistance = Infinity;
        
        this.enableDamping = true;
        this.dampingFactor = 0.05;
        
        this.enableZoom = true;
        this.zoomSpeed = 1.0;
        
        this.enableRotate = true;
        this.rotateSpeed = 1.0;
        
        this.enablePan = true;
        this.panSpeed = 1.0;
        
        this.autoRotate = false;
        this.autoRotateSpeed = 2.0;
        
        this.enableKeys = true;
        
        const scope = this;
        const STATE = {
            NONE: -1,
            ROTATE: 0,
            DOLLY: 1,
            PAN: 2,
            TOUCH_ROTATE: 3,
            TOUCH_PAN: 4,
            TOUCH_DOLLY_PAN: 5,
            TOUCH_DOLLY_ROTATE: 6
        };
        
        let state = STATE.NONE;
        const spherical = new THREE.Spherical();
        const sphericalDelta = new THREE.Spherical();
        let scale = 1;
        const panOffset = new THREE.Vector3();
        let zoomChanged = false;
        
        const rotateStart = new THREE.Vector2();
        const rotateEnd = new THREE.Vector2();
        const rotateDelta = new THREE.Vector2();
        
        const panStart = new THREE.Vector2();
        const panEnd = new THREE.Vector2();
        const panDelta = new THREE.Vector2();
        
        const dollyStart = new THREE.Vector2();
        const dollyEnd = new THREE.Vector2();
        const dollyDelta = new THREE.Vector2();
        
        this.update = function() {
            const offset = new THREE.Vector3();
            const quat = new THREE.Quaternion().setFromUnitVectors(object.up, new THREE.Vector3(0, 1, 0));
            const quatInverse = quat.clone().invert();
            
            const lastPosition = new THREE.Vector3();
            const lastQuaternion = new THREE.Quaternion();
            
            return function update() {
                const position = scope.object.position;
                offset.copy(position).sub(scope.target);
                offset.applyQuaternion(quat);
                
                spherical.setFromVector3(offset);
                
                if (scope.autoRotate && state === STATE.NONE) {
                    rotateLeft(getAutoRotationAngle());
                }
                
                spherical.theta += sphericalDelta.theta;
                spherical.phi += sphericalDelta.phi;
                
                spherical.theta = Math.max(0.01, Math.min(Math.PI - 0.01, spherical.theta));
                spherical.phi = Math.max(0, Math.min(Math.PI, spherical.phi));
                
                spherical.makeSafe();
                spherical.radius *= scale;
                spherical.radius = Math.max(scope.minDistance, Math.min(scope.maxDistance, spherical.radius));
                
                scope.target.add(panOffset);
                
                offset.setFromSpherical(spherical);
                offset.applyQuaternion(quatInverse);
                
                position.copy(scope.target).add(offset);
                scope.object.lookAt(scope.target);
                
                if (scope.enableDamping === true) {
                    sphericalDelta.theta *= (1 - scope.dampingFactor);
                    sphericalDelta.phi *= (1 - scope.dampingFactor);
                    panOffset.multiplyScalar(1 - scope.dampingFactor);
                } else {
                    sphericalDelta.set(0, 0, 0);
                    panOffset.set(0, 0, 0);
                }
                
                scale = 1;
                
                if (zoomChanged ||
                    lastPosition.distanceToSquared(scope.object.position) > 0.00001 ||
                    8 * (1 - lastQuaternion.dot(scope.object.quaternion)) > 0.00001) {
                    lastPosition.copy(scope.object.position);
                    lastQuaternion.copy(scope.object.quaternion);
                    zoomChanged = false;
                    return true;
                }
                
                return false;
            };
        }();
        
        function getAutoRotationAngle() {
            return 2 * Math.PI / 60 / 60 * scope.autoRotateSpeed;
        }
        
        function rotateLeft(angle) {
            sphericalDelta.theta -= angle;
        }
        
        function rotateUp(angle) {
            sphericalDelta.phi -= angle;
        }
        
        const panLeft = function() {
            const v = new THREE.Vector3();
            return function panLeft(distance, objectMatrix) {
                v.setFromMatrixColumn(objectMatrix, 0);
                v.multiplyScalar(-distance);
                panOffset.add(v);
            };
        }();
        
        const panUp = function() {
            const v = new THREE.Vector3();
            return function panUp(distance, objectMatrix) {
                v.setFromMatrixColumn(objectMatrix, 1);
                v.multiplyScalar(distance);
                panOffset.add(v);
            };
        }();
        
        function dollyIn(dollyScale) {
            scale /= dollyScale;
        }
        
        function dollyOut(dollyScale) {
            scale *= dollyScale;
        }
        
        function handleMouseDownRotate(event) {
            rotateStart.set(event.clientX, event.clientY);
        }
        
        function handleMouseDownDolly(event) {
            dollyStart.set(event.clientX, event.clientY);
        }
        
        function handleMouseDownPan(event) {
            panStart.set(event.clientX, event.clientY);
        }
        
        function handleMouseMoveRotate(event) {
            rotateEnd.set(event.clientX, event.clientY);
            rotateDelta.subVectors(rotateEnd, rotateStart).multiplyScalar(scope.rotateSpeed);
            
            const element = scope.domElement;
            rotateLeft(2 * Math.PI * rotateDelta.x / element.clientHeight);
            rotateUp(2 * Math.PI * rotateDelta.y / element.clientHeight);
            
            rotateStart.copy(rotateEnd);
            scope.update();
        }
        
        function handleMouseWheel(event) {
            if (event.deltaY < 0) {
                dollyOut(0.95);
            } else if (event.deltaY > 0) {
                dollyIn(0.95);
            }
            scope.update();
        }
        
        function onMouseDown(event) {
            if (scope.enabled === false) return;
            event.preventDefault();
            
            if (event.button === 0) {
                state = STATE.ROTATE;
                handleMouseDownRotate(event);
            }
            
            if (state !== STATE.NONE) {
                document.addEventListener('mousemove', onMouseMove, false);
                document.addEventListener('mouseup', onMouseUp, false);
            }
        }
        
        function onMouseMove(event) {
            if (scope.enabled === false) return;
            event.preventDefault();
            
            if (state === STATE.ROTATE) {
                handleMouseMoveRotate(event);
            }
        }
        
        function onMouseUp() {
            if (scope.enabled === false) return;
            document.removeEventListener('mousemove', onMouseMove, false);
            document.removeEventListener('mouseup', onMouseUp, false);
            state = STATE.NONE;
        }
        
        function onMouseWheel(event) {
            if (scope.enabled === false || scope.enableZoom === false || state !== STATE.NONE) return;
            event.preventDefault();
            event.stopPropagation();
            handleMouseWheel(event);
        }
        
        this.domElement.addEventListener('mousedown', onMouseDown, false);
        this.domElement.addEventListener('wheel', onMouseWheel, false);
        
        this.update();
    };
})();
