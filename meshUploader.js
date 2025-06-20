import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function setupMeshUploader(scene, camera, logger) {
    const meshUploadInput = document.getElementById('mesh-upload');
    const loader = new GLTFLoader();

    meshUploadInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) {
            return;
        }

        const url = URL.createObjectURL(file);
        logger.log(`Loading model: ${file.name}`);

        loader.load(url, (gltf) => {
            logger.log("Model loaded successfully.");
            const model = gltf.scene;

            // --- Normalize and Center Model ---
            // 1. Calculate bounding box
            const box = new THREE.Box3().setFromObject(model);
            const size = box.getSize(new THREE.Vector3());
            const center = box.getCenter(new THREE.Vector3());

            // 2. Rescale model to a standard size
            const maxDim = Math.max(size.x, size.y, size.z);
            const desiredSize = 10.0;
            const scale = desiredSize / maxDim;
            model.scale.set(scale, scale, scale);

            // 3. Center the model's geometry at its origin
            // We need to do this *after* scaling to get the new center.
            const newBox = new THREE.Box3().setFromObject(model);
            const newCenter = newBox.getCenter(new THREE.Vector3());
            model.position.sub(newCenter);

            // --- Position Model in Scene ---
            // Place model in front of the camera on the ground plane
            const distance = 25;
            const cameraDirection = new THREE.Vector3();
            camera.getWorldDirection(cameraDirection);
            
            const spawnPoint = new THREE.Vector3().copy(camera.position).add(cameraDirection.multiplyScalar(distance));
            
            // Get final size for correct ground placement
            const finalBox = new THREE.Box3().setFromObject(model);
            const finalSize = finalBox.getSize(new THREE.Vector3());
            
            model.position.copy(spawnPoint);
            model.position.y = finalSize.y / 2; // Adjust for model height to sit on the plane

            // Enable shadows for all meshes in the model
            model.traverse(function (child) {
                if (child.isMesh) {
                    child.castShadow = true;
                    child.receiveShadow = true;
                }
            });

            scene.add(model);
            logger.log(`Model ${file.name} added to the scene.`);
            
            URL.revokeObjectURL(url); // Clean up
            meshUploadInput.value = ''; // Reset input
        }, 
        (xhr) => { // onProgress
            if(xhr.lengthComputable) {
                const percentComplete = xhr.loaded / xhr.total * 100;
                logger.log(`Model loading: ${Math.round(percentComplete, 2)}% downloaded`);
            }
        }, 
        (error) => {
            logger.log('An error happened during model loading:', error);
            URL.revokeObjectURL(url); // Clean up
        });
    });
}