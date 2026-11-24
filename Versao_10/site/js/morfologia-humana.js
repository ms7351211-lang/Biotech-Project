document.addEventListener('DOMContentLoaded', () => {

    const container = document.getElementById('bioCanvasContainer');

    if (container && typeof THREE !== 'undefined') {
        
        // 1. CENA, CÂMERA E RENDERIZADOR
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
        camera.position.z = 16;

        const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
        renderer.setSize(container.clientWidth, container.clientHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        container.appendChild(renderer.domElement);

        // 2. ILUMINAÇÃO
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
        scene.add(ambientLight);

        const dirLight1 = new THREE.DirectionalLight(0x4ade80, 1.5);
        dirLight1.position.set(10, 20, 15);
        scene.add(dirLight1);

        const dirLight2 = new THREE.DirectionalLight(0x155e75, 1.0);
        dirLight2.position.set(-10, -10, -10);
        scene.add(dirLight2);

        // Grupo de Rotação Interativo
        const activeGroup = new THREE.Group();
        scene.add(activeGroup);

        // 3. MODELO 3D: DNA (HÉLICE DUPLA)
        function createDNAModel() {
            const group = new THREE.Group();
            const pairCount = 22;
            const radius = 2.2;
            const heightStep = 0.45;

            const sphereGeo = new THREE.SphereGeometry(0.28, 16, 16);
            const cylinderGeo = new THREE.CylinderGeometry(0.08, 0.08, 1, 8);

            const matStrand1 = new THREE.MeshPhongMaterial({ color: 0x34d399, shininess: 90 });
            const matStrand2 = new THREE.MeshPhongMaterial({ color: 0x60a5fa, shininess: 90 });
            const matBase = new THREE.MeshPhongMaterial({ color: 0xfacc15, shininess: 60 });

            for (let i = 0; i < pairCount; i++) {
                const angle = i * 0.35;
                const y = (i - pairCount / 2) * heightStep;

                const x1 = Math.cos(angle) * radius;
                const z1 = Math.sin(angle) * radius;
                const x2 = Math.cos(angle + Math.PI) * radius;
                const z2 = Math.sin(angle + Math.PI) * radius;

                // Esfera Fita 1
                const node1 = new THREE.Mesh(sphereGeo, matStrand1);
                node1.position.set(x1, y, z1);
                group.add(node1);

                // Esfera Fita 2
                const node2 = new THREE.Mesh(sphereGeo, matStrand2);
                node2.position.set(x2, y, z2);
                group.add(node2);

                // Conexão Central (Base Nitrogenada)
                const bond = new THREE.Mesh(cylinderGeo, matBase);
                bond.position.set((x1 + x2) / 2, y, (z1 + z2) / 2);
                bond.scale.set(1, radius * 2, 1);
                bond.rotation.z = Math.PI / 2;
                bond.rotation.y = -angle;
                group.add(bond);
            }

            return group;
        }

        // 4. MODELO 3D: CAPSÍDEO VIRAL
        function createCapsidModel() {
            const group = new THREE.Group();

            const geoCapsid = new THREE.IcosahedronGeometry(3.0, 1);
            const matCapsid = new THREE.MeshPhongMaterial({
                color: 0x065f46,
                wireframe: false,
                flatShading: true,
                shininess: 80
            });
            const core = new THREE.Mesh(geoCapsid, matCapsid);
            group.add(core);

            // Glicoproteínas (Espículas)
            const spikeGeo = new THREE.CylinderGeometry(0.08, 0.2, 1.2, 8);
            const topGeo = new THREE.SphereGeometry(0.25, 8, 8);
            const spikeMat = new THREE.MeshPhongMaterial({ color: 0x34d399 });

            const pos = geoCapsid.attributes.position;
            for (let i = 0; i < pos.count; i += 3) {
                const v = new THREE.Vector3(pos.getX(i), pos.getY(i), pos.getZ(i)).normalize();

                const spike = new THREE.Mesh(spikeGeo, spikeMat);
                spike.position.copy(v.clone().multiplyScalar(3.4));
                spike.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v);

                const top = new THREE.Mesh(topGeo, spikeMat);
                top.position.copy(v.clone().multiplyScalar(4.0));

                group.add(spike);
                group.add(top);
            }

            return group;
        }

        // Modelo Padrão Inicial
        let currentModel = createDNAModel();
        activeGroup.add(currentModel);

        // 5. INTERAÇÃO VIA MOUSE (ARRASTAR PARA ROTACIONAR E ZOOM)
        let isDragging = false;
        let previousMousePosition = { x: 0, y: 0 };

        container.addEventListener('mousedown', (e) => {
            isDragging = true;
            previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
        });

        container.addEventListener('mousemove', (e) => {
            if (!isDragging) return;

            const deltaMove = {
                x: e.clientX - previousMousePosition.x,
                y: e.clientY - previousMousePosition.y
            };

            activeGroup.rotation.y += deltaMove.x * 0.008;
            activeGroup.rotation.x += deltaMove.y * 0.008;

            previousMousePosition = { x: e.clientX, y: e.clientY };
        });

        // Zoom via Scroll
        container.addEventListener('wheel', (e) => {
            e.preventDefault();
            camera.position.z += e.deltaY * 0.01;
            camera.position.z = Math.min(Math.max(camera.position.z, 8), 28);
        }, { passive: false });

        // Ajuste no Redimensionamento da Janela
        window.addEventListener('resize', () => {
            const width = container.clientWidth;
            const height = container.clientHeight;
            camera.aspect = width / height;
            camera.updateProjectionMatrix();
            renderer.setSize(width, height);
        });

        // Loop de Animação Continuado
        function animate() {
            requestAnimationFrame(animate);

            if (!isDragging) {
                activeGroup.rotation.y += 0.004;
            }

            renderer.render(scene, camera);
        }
        animate();

        // 6. ALTERNÂNCIA DOS BOTÕES
        const bioButtons = document.querySelectorAll('.bio-btn');
        const molTitle = document.getElementById('molTitle');
        const molDesc = document.getElementById('molDesc');

        bioButtons.forEach(button => {
            button.addEventListener('click', () => {
                bioButtons.forEach(btn => btn.classList.remove('active'));
                button.classList.add('active');

                const modelType = button.getAttribute('data-model');
                activeGroup.remove(currentModel);

                if (modelType === 'capsid') {
                    currentModel = createCapsidModel();
                    if (molTitle) molTitle.innerText = "Capsídeo Viral (Icosaédrico)";
                    if (molDesc) molDesc.innerText = "Inspeção detalhada de glicoproteínas externas e do invólucro proteico viral.";
                } else {
                    currentModel = createDNAModel();
                    if (molTitle) molTitle.innerText = "Estrutura Molecular Selecionada";
                    if (molDesc) molDesc.innerText = "Interaja arrastando o modelo para inspecionar as pontes de hidrogênio e as interações hidrofóbicas da cadeia lateral.";
                }

                activeGroup.add(currentModel);
                activeGroup.rotation.set(0, 0, 0);
            });
        });
    }
});