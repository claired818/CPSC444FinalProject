import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

// Scene
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

// Camera
const camera = new THREE.PerspectiveCamera(
    90,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 25, 75);

// Renderer
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.shadowMap.enabled = true;

document.body.appendChild(renderer.domElement);

// Orbit Controls
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 1;

// GLTF Loader
const modelLoader = new GLTFLoader();

// Ambient Light
const ambientLight = new THREE.AmbientLight(
    0xffffff,
    1
);

scene.add(ambientLight);

// Directional Light
const directionalLight = new THREE.DirectionalLight(
    0xffffff,
    1
);

directionalLight.position.set(0, 15, 50);
directionalLight.castShadow = true;

scene.add(directionalLight);

const target = new THREE.Object3D();
// target.position.set(0, 0, -50);
scene.add(target);
directionalLight.target = target;

const helper = new THREE.DirectionalLightHelper( directionalLight, 5 );
// scene.add( helper );

// Ground
const groundGeometry = new THREE.BoxGeometry(100, 1, 90);
const groundMaterial = new THREE.MeshStandardMaterial({color: 0x88ff88});
const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
);
ground.receiveShadow = true;

scene.add(ground);

// Barn
modelLoader.load("models/barn.glb", (gltf) => {
    const barn = gltf.scene;
    barn.scale.set(3, 3, 3);
    barn.position.z = -31;

    barn.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(barn);
});

// Fence
// back
for (let x = -42; x <= -17; x += 12.5) {
    modelLoader.load("models/fence.glb", (gltf) => {
        const fence = gltf.scene;
        fence.scale.set(7, 7, 7);
        fence.position.set(x, 0, -42.75);

        fence.traverse((part) => {
            if (part.isMesh) {
                part.castShadow = true;
                part.receiveShadow = true;
            }
        });

        scene.add(fence);
    });
}

for (let x = 17; x <= 42; x += 12.5) {
    modelLoader.load("models/fence.glb", (gltf) => {
        const fence = gltf.scene;
        fence.scale.set(7, 7, 7);
        fence.position.set(x, 0, -42.75);

        fence.traverse((part) => {
            if (part.isMesh) {
                part.castShadow = true;
                part.receiveShadow = true;
            }
        });

        scene.add(fence);
    });
}

// left
for (let z = -37.5; z <= 42; z += 12.5) {
    modelLoader.load("models/fence.glb", (gltf) => {
        const fence = gltf.scene;
        fence.scale.set(7, 7, 7);
        fence.rotation.y = Math.PI * 0.5;
        fence.position.set(-47.25, 0, z);

        fence.traverse((part) => {
            if (part.isMesh) {
                part.castShadow = true;
                part.receiveShadow = true;
            }
        });

        scene.add(fence);
    });
}

// right
for (let z = -37.5; z <= 42; z += 12.5) {
    modelLoader.load("models/fence.glb", (gltf) => {
        const fence = gltf.scene;
        fence.scale.set(7, 7, 7);
        fence.rotation.y = Math.PI * 0.5;
        fence.position.set(47.25, 0, z);

        fence.traverse((part) => {
            if (part.isMesh) {
                part.castShadow = true;
                part.receiveShadow = true;
            }
        });

        scene.add(fence);
    });
}

// front
for (let x = -42; x <= -17; x += 12.5) {
    modelLoader.load("models/fence.glb", (gltf) => {
        const fence = gltf.scene;
        fence.scale.set(7, 7, 7);
        fence.position.set(x, 0, 42.75);

        fence.traverse((part) => {
            if (part.isMesh) {
                part.castShadow = true;
                part.receiveShadow = true;
            }
        });

        scene.add(fence);
    });
}

for (let x = 17; x <= 42; x += 12.5) {
    modelLoader.load("models/fence.glb", (gltf) => {
        const fence = gltf.scene;
        fence.scale.set(7, 7, 7);
        fence.position.set(x, 0, 42.75);

        fence.traverse((part) => {
            if (part.isMesh) {
                part.castShadow = true;
                part.receiveShadow = true;
            }
        });

        scene.add(fence);
    });
}

//Rocks
// modelLoader.load("models/rock1.glb", (gltf)=> {
//     const rock = gltf.scene;
//     rock.scale.set(7, 7, 7);

//     rock.traverse((part) => {
//         if (part.isMesh) {
//             part.castShadow = true;
//         }
//     });

//     scene.add(rock);
// });

// Animate
function animate() {
    requestAnimationFrame(animate);
    
    controls.update();

    renderer.render(scene, camera);
}

animate();