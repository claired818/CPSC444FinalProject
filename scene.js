import * as THREE from 'three';

import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RGBELoader } from 'three/addons/loaders/RGBELoader.js';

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

// Texture Loader
const textureLoader = new THREE.TextureLoader();

// Audio Listener
const audioListener = new THREE.AudioListener();
camera.add(audioListener);
const audioLoader = new THREE.AudioLoader();
const backgroundMusic = new THREE.Audio(audioListener);
audioLoader.load("sounds/Drankin Song.mp3", function(buffer) {
    backgroundMusic.setBuffer(buffer);
    backgroundMusic.setVolume(6);
});
const mooSound = new THREE.Audio(audioListener);
audioLoader.load("sounds/Cow Moo.mp3", function(buffer){
    mooSound.setBuffer(buffer);
    mooSound.setVolume(10);
    mooSound.duration = 4;
});

// RGBE Loader
const rgbeLoader = new RGBELoader();

rgbeLoader.load("textures/sky.hdr", (texture) => {
    texture.mapping = THREE.EquirectangularReflectionMapping;
    scene.background = texture;
});

// Progress Message
const progressMessage = document.createElement("div");
progressMessage.style.position = "fixed";
progressMessage.style.top = "24px";
progressMessage.style.left = "24px";
progressMessage.style.fontFamily = "serif";
progressMessage.style.fontSize = "24px";
progressMessage.style.color = "#000000";
progressMessage.style.zIndex = "10";
progressMessage.style.padding = "15px";
progressMessage.style.background = "#6ca5bc";
progressMessage.style.borderRadius = "10px";
document.body.appendChild(progressMessage);

// Ambient Light
const ambientLight = new THREE.AmbientLight(
    0xbbeeff,
    1
);

scene.add(ambientLight);

// Directional Light
const directionalLight = new THREE.DirectionalLight(
    0xccbb00,
    15
);

directionalLight.position.set(-80, 25, 0);
directionalLight.castShadow = true;
directionalLight.shadow.camera.left = -75;
directionalLight.shadow.camera.right = 75;
directionalLight.shadow.camera.top = 75;
directionalLight.shadow.camera.bottom = -75;
directionalLight.shadow.camera.updateProjectionMatrix();

scene.add(directionalLight);

// Point Light
const pointLight = new THREE.PointLight(
    0xaa8800,
    50,
    0,
    1.5
);
pointLight.position.set(0, 11, -20);

scene.add(pointLight);

const pointLightHelper = new THREE.PointLightHelper(pointLight);

// Ground
const groundGeometry = new THREE.BoxGeometry(100, 1, 90);
const groundMaterial = new THREE.MeshStandardMaterial({
    map: textureLoader.load("textures/ground/ground_diff.jpg"),
    normalMap: textureLoader.load("textures/ground/ground_nor.jpg"),
    aoMap: textureLoader.load("textures/ground/ground_ao.jpg"),
    roughnessMap: textureLoader.load("textures/ground/ground_rough.jpg")
});
const ground = new THREE.Mesh(
    groundGeometry,
    groundMaterial
);
ground.receiveShadow = true;

scene.add(ground);

// Barn
let obstacles = [];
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

    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(barn);

    collisionBox.min.set(barn.position.x - 10.75, 0, barn.position.z - 12.5);
    collisionBox.max.set(barn.position.x + 10.75, barn.position.y + 25, barn.position.z + 12.5);

    obstacles.push(collisionBox);
});

modelLoader.load("models/lantern.glb", (gltf) => {
    const lantern = gltf.scene;
    lantern.scale.set(2, 2, 2);
    lantern.position.set(0, 10, -20);

    scene.add(lantern);
})

const barnFloorGeo = new THREE.BoxGeometry(20, 0.5, 20);
const barnFloorMat = new THREE.MeshStandardMaterial({
    map: textureLoader.load("textures/barnFloor/barnFloor_diff.jpg"),
    normalMap: textureLoader.load("textures/barnFloor/barnFloor_nor.jpg"),
    aoMap: textureLoader.load("textures/barnFloor/barnFloor_ao.jpg"),
    roughnessMap: textureLoader.load("textures/barnFloor/barnFloor_rough.jpg")
});
const barnFloor = new THREE.Mesh(barnFloorGeo, barnFloorMat);
barnFloor.position.set(0, 0.75, -30);

scene.add(barnFloor);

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

// Trees
modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(-29, 10, -30);

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);

    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 0.5, 0, tree.position.z - 2.5);
    collisionBox.max.set(tree.position.x + 2, tree.position.y + 5, tree.position.z);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(-32, 10, -7);
    tree.rotation.y = Math.PI * 0.25;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);
    
    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 1.75, 0, tree.position.z - 2.75);
    collisionBox.max.set(tree.position.x + 0.75, tree.position.y + 5, tree.position.z - 0.25);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(-17, 10, 7);
    tree.rotation.y = Math.PI * 0.5;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);
    
    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 2.75, 0, tree.position.z - 2);
    collisionBox.max.set(tree.position.x, tree.position.y + 5, tree.position.z + 0.25);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(-31, 10, 30);
    tree.rotation.y = Math.PI * 0.75;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);
    
    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 2.75, 0, tree.position.z - 1);
    collisionBox.max.set(tree.position.x - 0.5, tree.position.y + 5, tree.position.z + 1.75);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(-17, 10, 26);
    tree.rotation.y = Math.PI * 0.75;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);
    
    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 3, 0, tree.position.z - 1);
    collisionBox.max.set(tree.position.x - 0.25, tree.position.y + 5, tree.position.z + 1.5);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(24, 10, -20);
    tree.rotation.y = Math.PI;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);
    
    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 2.25, 0, tree.position.z + 0.25);
    collisionBox.max.set(tree.position.x + 0.5, tree.position.y + 5, tree.position.z + 2.5);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(12, 10, 10);
    tree.rotation.y = Math.PI * 1.25;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);

    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x - 1, 0, tree.position.z + 0.5);
    collisionBox.max.set(tree.position.x + 1.75, tree.position.y + 5, tree.position.z + 2.75);

    obstacles.push(collisionBox);
});

modelLoader.load("models/tree.glb", (gtlf) => {
    const tree = gtlf.scene;
    tree.scale.set(6, 6, 6);
    tree.position.set(27, 10, 25);
    tree.rotation.y = Math.PI * 1.5;

    tree.traverse((part) => {
        if (part.isMesh) {
            part.castShadow = true;
            part.receiveShadow = true;
        }
    });

    scene.add(tree);
    
    const collisionBox = new THREE.Box3();
    collisionBox.setFromObject(tree);

    collisionBox.min.set(tree.position.x + 0.5, 0, tree.position.z - 0.25);
    collisionBox.max.set(tree.position.x + 2.5, tree.position.y + 5, tree.position.z + 2);

    obstacles.push(collisionBox);
});

// Water
const waterGeo = new THREE.CylinderGeometry(7, 7, 1);
const waterMat = new THREE.MeshStandardMaterial({
    map: textureLoader.load("textures/water/water_color.jpg"),
    normalMap: textureLoader.load("textures/water/water_norm.jpg"),
    aoMap: textureLoader.load("textures/water/water_occ.jpg"),
    roughnessMap: textureLoader.load("textures/water/water_rough.jpg")
});
const water = new THREE.Mesh(waterGeo, waterMat);
water.position.set(36, 0.5, 33);

scene.add(water);

let cows = []; // a Map of the cows in the scene
let redCowsBorn = 0;
function addCow(genes, born = false) {
    if (genes.includes("A")) {
        modelLoader.load("models/blackCow.glb", (gtlf) => {
            const cow = gtlf.scene;
            let direction = Math.floor(Math.random() * 8);
            cow.rotation.y = Math.PI * (direction * 0.25);
            cow.position.set(-1.5, 0.5, 0);

            cow.traverse((part) => {
                if (part.isMesh) {
                    part.castShadow = true;
                    part.receiveShadow = true;
                }
            });

            scene.add(cow);

            let mixer = new THREE.AnimationMixer(cow);
            let walk = mixer.clipAction(gtlf.animations[9]);
            walk.play();
            
            const collisionBox = new THREE.Box3();

            cows.push(new Map([["cow",cow], ["direction", direction], ["mixer", mixer], 
                ["walk", walk], ["steps", 0], ["box", collisionBox], 
                ["lastIntersection", 0], ["genes", genes]]));
        });
    } else {
        modelLoader.load("models/redCow.glb", (gtlf) => {
            const cow = gtlf.scene;
            let direction = Math.floor(Math.random() * 8);
            cow.rotation.y = Math.PI * (direction * 0.25);
            cow.position.set(1.5, 0.5, 0);

            cow.traverse((part) => {
                if (part.isMesh) {
                    part.castShadow = true;
                    part.receiveShadow = true;
                }
            });

            scene.add(cow);

            let mixer = new THREE.AnimationMixer(cow);
            let walk = mixer.clipAction(gtlf.animations[9]);
            walk.play();
            
            const collisionBox = new THREE.Box3();

            cows.push(new Map([["cow",cow], ["direction", direction], ["mixer", mixer], 
                ["walk", walk], ["steps", 0], ["box", collisionBox], 
                ["lastIntersection", 0], ["genes", genes]]));

            if (born) {
                redCowsBorn++;
            }
        });
    }
}

// Starter Cows
addCow(["A", "A"]); // homozygous black cow
addCow(["a", "a"]); // homozygous red cow

// Raycaster
const raycaster = new THREE.Raycaster();

// Key Event Listener
const keys = {};
let spawned = false;
window.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});
window.addEventListener('keyup', (e) => {
    keys[e.key] = false;
    spawned = false;
});

// Animate
const clock = new THREE.Clock();
function animate() {
    requestAnimationFrame(animate);
    
    backgroundMusic.play();

    const delta = clock.getDelta();

    if (!spawned) {
        if (keys["b"] || keys["B"]) {
            addCow(["A", "A"]);
            spawned = true;
            mooSound.play();
        }
        if (keys["h"] || keys["H"]) {
            addCow(["A", "a"]);
            spawned = true;
            mooSound.play();
        }
        if (keys["r"] || keys["R"]) {
            addCow(["a", "a"]);
            spawned = true;
            mooSound.play();
        }
    }

    cows.forEach(cow => {
        if (cow.get("mixer")) {
            cow.get("mixer").update(delta);
        }

        const direction = new THREE.Vector3(0, 0, 1).applyQuaternion(cow.get("cow").quaternion);
        let origin = cow.get("cow").position.clone();
        origin.y = 4.5;
        raycaster.set(origin, direction);

        cows.forEach(otherCow => {
            let distance = Math.hypot(cow.get("cow").position.x - otherCow.get("cow").position.x, 
                cow.get("cow").position.z - otherCow.get("cow").position.z);
            if (raycaster.intersectObject(otherCow.get("cow"), true).length > 0 && 
                cow.get("lastIntersection") >= 200 && otherCow.get("lastIntersection") >= 200) {
                    let newGenes = [];
                    newGenes.push(cow.get("genes")[Math.floor(Math.random() * 2)]);
                    newGenes.push(otherCow.get("genes")[Math.floor(Math.random() * 2)]);
                    addCow(newGenes, true);
                    mooSound.play();
                    
                    cow.set("lastIntersection", 0);
                    otherCow.set("lastIntersection", 0);
            }
        });

        cow.get("box").setFromObject(cow.get("cow"));
        if (cow.get("direction") == 0) {
            cow.get("box").min.set(cow.get("cow").position.x - 1.25, 0, 
                cow.get("cow").position.z - 3);
            cow.get("box").max.set(cow.get("cow").position.x + 1.25, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 5);
        } else if (cow.get("direction") == 1) {
            cow.get("box").min.set(cow.get("cow").position.x - 2.25, 0, 
                cow.get("cow").position.z - 2.5);
            cow.get("box").max.set(cow.get("cow").position.x + 3.5, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 4);
        } else if (cow.get("direction") == 2) {
            cow.get("box").min.set(cow.get("cow").position.x - 2.5, 0, 
                cow.get("cow").position.z - 1);
            cow.get("box").max.set(cow.get("cow").position.x + 5, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 1);
        } else if (cow.get("direction") == 3) {
            cow.get("box").min.set(cow.get("cow").position.x - 2.25, 0, 
                cow.get("cow").position.z - 4);
            cow.get("box").max.set(cow.get("cow").position.x + 3.5, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 2.5);
        } else if (cow.get("direction") == 4) {
            cow.get("box").min.set(cow.get("cow").position.x - 1.25, 0, 
                cow.get("cow").position.z - 5);
            cow.get("box").max.set(cow.get("cow").position.x + 1.25, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 3);
        } else if (cow.get("direction") == 5) {
            cow.get("box").min.set(cow.get("cow").position.x - 3.5, 0, 
                cow.get("cow").position.z - 4);
            cow.get("box").max.set(cow.get("cow").position.x + 2.25, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 2.5);
        } else if (cow.get("direction") == 6) {
            cow.get("box").min.set(cow.get("cow").position.x - 5, 0, 
                cow.get("cow").position.z - 1);
            cow.get("box").max.set(cow.get("cow").position.x + 2.5, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 1);
        } else {
            cow.get("box").min.set(cow.get("cow").position.x - 3.5, 0, 
                cow.get("cow").position.z - 2.5);
            cow.get("box").max.set(cow.get("cow").position.x + 2.25, cow.get("cow").position.y + 5, 
                cow.get("cow").position.z + 4);
        }

        obstacles.forEach(obstacle => {
            if (cow.get("box").intersectsBox(obstacle)) {
                cow.set("direction", Math.floor(Math.random() * 8));
                cow.set("steps", 0);
            }
        });

        cow.get("cow").rotation.y = Math.PI * (cow.get("direction") * 0.25);

        if (cow.get("cow").position.z < 37 && [0, 1, 7].includes(cow.get("direction"))) {
            cow.get("walk").play();
            cow.get("cow").position.z += 0.05;
        }
        if (cow.get("cow").position.z > -37 && [3, 4, 5].includes(cow.get("direction"))) {
            cow.get("walk").play();
            cow.get("cow").position.z -= 0.05;
        }
        if (cow.get("cow").position.x < 41 && [1, 2, 3].includes(cow.get("direction"))) {
            cow.get("walk").play();
            cow.get("cow").position.x += 0.05;
        } 
        if (cow.get("cow").position.x > -41 && [5, 6, 7].includes(cow.get("direction"))) {
            cow.get("walk").play();
            cow.get("cow").position.x -= 0.05;
        }

        if (cow.get("steps") > 150) {
            cow.set("direction", Math.floor(Math.random() * 8));
            cow.set("steps", 0);
        } else {
            cow.set("steps", cow.get("steps") + 1);
        }

        cow.set("lastIntersection", cow.get("lastIntersection") + 1);
    });

    if (cows.length > 15) {
        let removedCow = cows.shift();
        scene.remove(removedCow.get("cow"));
    }

    progressMessage.textContent = `Red Cows Born: ${redCowsBorn} / 10`;

    if (redCowsBorn >= 10) {
        progressMessage.textContent += " You win!";
    }

    controls.update();

    renderer.render(scene, camera);
}

animate();