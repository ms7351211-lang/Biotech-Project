/* ---------------------------------------------------------------
   Navbar: efeito de rolagem, dropdown de perfil e dados do usuário
---------------------------------------------------------------- */
(function () {
  const navbar = document.getElementById('navbar');
  if (navbar) {
    window.addEventListener('scroll', () => {
      navbar.classList.toggle('scrolled', window.scrollY > 50);
    });
  }

  const userProfile = document.getElementById('userProfile');
  const userTrigger = document.getElementById('userTrigger');
  if (userTrigger) {
    userTrigger.addEventListener('click', (e) => {
      e.stopPropagation();
      userProfile.classList.toggle('open');
    });
    document.addEventListener('click', (e) => {
      if (!userProfile.contains(e.target)) userProfile.classList.remove('open');
    });
  }

  const sessionData = localStorage.getItem('userLoggedIn');
  if (sessionData) {
    try {
      const user = JSON.parse(sessionData);
      const name = user.name || 'Usuário';
      const email = user.email || 'usuario@biotech.com';
      const course = user.course || 'Biotecnologia';
      const id = user.id || 'BT-0000';
      const since = user.since || '2026';
      const initial = name.trim().charAt(0).toUpperCase() || 'U';
      const set = (id_, text) => { const el = document.getElementById(id_); if (el) el.textContent = text; };
      set('userAvatar', initial);
      set('userCardAvatar', initial);
      set('userTriggerName', name);
      set('userCardName', name);
      set('userCardEmail', email);
      set('userCardCourse', course);
      set('userCardId', id);
      set('userCardSince', since);
    } catch (e) { /* sessão inválida, mantém placeholders */ }
  }

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('userLoggedIn');
    });
  }
})();

/* ---------------------------------------------------------------
   Data: the 12 modules and which 3D structure represents each one
---------------------------------------------------------------- */
const MODULES = [
  { deg: '0°', title: 'Módulo 1 — Fundamentos Científicos e Acadêmicos', desc: 'Base de biologia, química e metodologia científica para sustentar toda a trilha.', examples: 'Prótons, nêutrons, elétrons e organização dos elementos.', type: 'atom' },
  { deg: '30°', title: 'Módulo 2 — Biologia e Saúde Humana', desc: 'Anatomia, fisiologia e a célula humana como unidade básica da saúde.', examples: 'Membrana plasmática, núcleo, mitocôndrias e ribossomos.', type: 'cell' },
  { deg: '60°', title: 'Módulo 3 — Química e Biomoléculas', desc: 'Estrutura e função de proteínas, lipídios e ácidos nucleicos em laboratório.', examples: 'Aminoácidos, glicose, lipídios e ligações químicas.', type: 'molecule' },
  { deg: '90°', title: 'Módulo 4 — Biologia Celular e Genética', desc: 'Herança, expressão gênica e edição genômica com CRISPR.', examples: 'Dupla-hélice, genes, cromossomos e pareamento de bases.', type: 'dna' },
  { deg: '120°', title: 'Módulo 5 — Microbiologia e Processos Biológicos', desc: 'Cultivo, identificação e controle de microrganismos em bioprocessos.', examples: 'Bacilos, colônias, placas de Petri e crescimento microbiano.', type: 'bacteria' },
  { deg: '150°', title: 'Módulo 6 — Tecnologia Laboratorial e Métodos', desc: 'Instrumentação, boas práticas e protocolos de bancada.', examples: 'Microscópio, pipeta, tubos de ensaio e equipamentos de proteção.', type: 'labtech' },
  { deg: '180°', title: 'Módulo 7 — Biotecnologia Molecular', desc: 'Clonagem, PCR e engenharia de DNA recombinante em plasmídeos.', examples: 'Plasmídeos, enzimas de restrição, primers e PCR.', type: 'plasmid' },
  { deg: '210°', title: 'Módulo 8 — Bioinformática', desc: 'Análise de dados biológicos com programação e IA aplicada.', examples: 'Sequenciamento, alinhamento genético e bancos de dados.', type: 'network' },
  { deg: '240°', title: 'Módulo 9 — Biotecnologia Industrial e Inovação', desc: 'Escalonamento de bioprocessos em biorreatores para produção industrial.', examples: 'Fermentadores, sensores, controle de pH e oxigenação.', type: 'reactor' },
  { deg: '270°', title: 'Módulo 10 — Biotecnologia Vegetal e Ambiental', desc: 'Melhoramento genético, bioinsumos e agricultura sustentável.', examples: 'Cloroplastos, estômatos, raízes e cultura de tecidos vegetais.', type: 'plant' },
  { deg: '300°', title: 'Módulo 11 — Biotecnologia Aplicada', desc: 'Projetos integrados em saúde, agro e indústria com parceiros reais.', examples: 'Vacinas, bioinsumos, diagnóstico e cultura celular.', type: 'appliedbio' },
  { deg: '330°', title: 'Módulo 12 — Inovação e Mercado', desc: 'Empreendedorismo, propriedade intelectual e entrada no mercado biotech.', examples: 'Biofábricas, protótipos, produtos biológicos e inovação.', type: 'innovation' },
];

/* ---------------------------------------------------------------
   Small geometry helpers
---------------------------------------------------------------- */
function sphereMesh(radius, color, opts = {}) {
  const geo = new THREE.SphereGeometry(radius, opts.seg || 16, opts.seg || 16);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: opts.roughness ?? .45, metalness: opts.metalness ?? .1, transparent: !!opts.opacity, opacity: opts.opacity ?? 1, side: opts.side || THREE.FrontSide });
  const m = new THREE.Mesh(geo, mat);
  return m;
}
function cylinderBetween(a, b, radius, color, opts = {}) {
  const dir = new THREE.Vector3().subVectors(b, a);
  const len = dir.length();
  const geo = new THREE.CylinderGeometry(radius, opts.radius2 ?? radius, len, opts.seg || 8);
  const mat = new THREE.MeshStandardMaterial({ color, roughness: .5, metalness: .05, transparent: !!opts.opacity, opacity: opts.opacity ?? 1 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.copy(a).add(b).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
  return mesh;
}
function fibonacciSphere(n, radius) {
  const pts = []; const offset = 2 / n; const inc = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = ((i * offset) - 1) + (offset / 2); const r = Math.sqrt(Math.max(0, 1 - y * y)); const phi = i * inc;
    pts.push(new THREE.Vector3(Math.cos(phi) * r * radius, y * radius, Math.sin(phi) * r * radius));
  }
  return pts;
}

/* ---------------------------------------------------------------
   Builders — each returns { group, dist, update(t) }
---------------------------------------------------------------- */
const BUILDERS = {

  atom() {
    const group = new THREE.Group();
    group.add(sphereMesh(2.4, 0xb9ef52, { metalness: .2, roughness: .3 }));
    const ringColors = [0x89d9b3, 0xffffff, 0x3ab576];
    const tilts = [0, Math.PI / 3, -Math.PI / 3];
    const electrons = [];
    ringColors.forEach((c, i) => {
      const torus = new THREE.Mesh(new THREE.TorusGeometry(6, 0.06, 8, 64), new THREE.MeshStandardMaterial({ color: c, roughness: .4 }));
      torus.rotation.x = tilts[i]; torus.rotation.y = i * 0.6;
      group.add(torus);
      const e = sphereMesh(0.5, 0xffffff, { metalness: .3 });
      torus.add(e);
      e.position.set(6, 0, 0);
      electrons.push({ mesh: e, torus, speed: 0.9 + i * 0.4 });
    });
    return { group, dist: 20, update(t) { electrons.forEach(el => { el.mesh.position.set(Math.cos(t * el.speed) * 6, 0, Math.sin(t * el.speed) * 6); }); } };
  },

  cell() {
    const group = new THREE.Group();
    const membrane = sphereMesh(7, 0x8fe3ad, { opacity: .22, side: THREE.DoubleSide, roughness: .6 });
    group.add(membrane);
    const nucleus = sphereMesh(2.6, 0x1f6b44, { roughness: .4 });
    nucleus.position.set(0.5, 0.4, 0.6);
    group.add(nucleus);
    const organellePos = [[3, 2, 1], [-3, -2, 1.5], [2, -3, -2], [-2, 3, -1.5], [0, -1, 3.5]];
    organellePos.forEach(p => {
      const organelleGeo = THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.5, 1, 4, 8) : new THREE.SphereGeometry(0.6, 10, 10);
      const o = new THREE.Mesh(organelleGeo, new THREE.MeshStandardMaterial({ color: 0xb9ef52, roughness: .5 }));
      o.position.set(...p);
      o.rotation.set(Math.random(), Math.random(), 0);
      group.add(o);
    });
    const cells = [];
    for (let i = 0; i < 4; i++) {
      const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 0.3, 20), new THREE.MeshStandardMaterial({ color: 0xd9634f, roughness: .45 }));
      const ang = (i / 4) * Math.PI * 2;
      disc.position.set(Math.cos(ang) * 10, Math.sin(i) * 2, Math.sin(ang) * 10);
      disc.rotation.z = Math.PI / 2.3;
      group.add(disc);
      cells.push({ mesh: disc, ang, r: 10, y: Math.sin(i) * 2, speed: 0.25 + i * 0.05 });
    }
    return { group, dist: 24, update(t) { cells.forEach(c => { const a = c.ang + t * c.speed; c.mesh.position.set(Math.cos(a) * c.r, c.y, Math.sin(a) * c.r); }); } };
  },

  molecule() {
    const group = new THREE.Group();
    const CPK = { C: 0x4a4a4a, O: 0xe25c4a, H: 0xf2f2f2 };
    const ringN = 6, ringR = 3.2;
    const ring = [];
    for (let i = 0; i < ringN; i++) {
      const a = (i / ringN) * Math.PI * 2;
      ring.push(new THREE.Vector3(Math.cos(a) * ringR, Math.sin(a * 0.6) * 0.6, Math.sin(a) * ringR));
    }
    ring.forEach((p, i) => {
      const isO = i === 2;
      const atom = sphereMesh(isO ? 0.85 : 0.75, isO ? CPK.O : CPK.C, { roughness: .35, metalness: .1 });
      atom.position.copy(p); group.add(atom);
      const next = ring[(i + 1) % ringN];
      group.add(cylinderBetween(p, next, 0.18, 0xcfcfcf));
    });
    ring.forEach((p, i) => {
      if (i % 2 === 0) {
        const dir = p.clone().normalize();
        const oh = p.clone().add(dir.clone().multiplyScalar(2.2));
        const o = sphereMesh(0.6, CPK.O, { roughness: .35 }); o.position.copy(oh); group.add(o);
        group.add(cylinderBetween(p, oh, 0.14, 0xcfcfcf));
        const hh = oh.clone().add(dir.clone().multiplyScalar(1.4));
        const h = sphereMesh(0.35, CPK.H, { roughness: .4 }); h.position.copy(hh); group.add(h);
        group.add(cylinderBetween(oh, hh, 0.1, 0xcfcfcf));
      }
    });
    return { group, dist: 18 };
  },

  dna() {
    const group = new THREE.Group();
    const matA = new THREE.MeshStandardMaterial({ color: 0xb9ef52, roughness: .4 });
    const matB = new THREE.MeshStandardMaterial({ color: 0x3ab576, roughness: .4 });
    const rungColors = [0xffffff, 0xdff4b0, 0x89d9b3, 0x1f6b44];
    const count = 44, radius = 5, height = 24, turns = 2.6;
    for (let i = 0; i < count; i++) {
      const t = i / (count - 1); const angle = t * Math.PI * 2 * turns; const y = t * height - height / 2;
      const pa = new THREE.Vector3(Math.cos(angle) * radius, y, Math.sin(angle) * radius);
      const pb = new THREE.Vector3(Math.cos(angle + Math.PI) * radius, y, Math.sin(angle + Math.PI) * radius);
      const sa = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), matA); sa.position.copy(pa); group.add(sa);
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.55, 10, 10), matB); sb.position.copy(pb); group.add(sb);
      if (i % 2 === 0) group.add(cylinderBetween(pa, pb, 0.18, rungColors[i % rungColors.length]));
    }
    return { group, dist: 26 };
  },

  bacteria() {
    // Placa de Petri com colônias e bactérias em bastonete — cena de cultivo microbiológico
    const group = new THREE.Group();

    const dishMat = new THREE.MeshStandardMaterial({ color: 0xbfe8d1, transparent: true, opacity: .22, roughness: .1, side: THREE.DoubleSide });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(8.2, 8.2, 1, 40), dishMat);
    base.position.y = -1.2; group.add(base);

    const agar = new THREE.Mesh(new THREE.CylinderGeometry(7.7, 7.7, 0.5, 40), new THREE.MeshStandardMaterial({ color: 0xe7dcae, roughness: .55 }));
    agar.position.y = -0.85; group.add(agar);

    const lid = new THREE.Mesh(new THREE.CylinderGeometry(8.5, 8.5, 0.5, 40, 1, true), new THREE.MeshStandardMaterial({ color: 0xd9f0e2, transparent: true, opacity: .16, side: THREE.DoubleSide, roughness: .05 }));
    lid.position.y = 4.6; group.add(lid);
    const lidTop = new THREE.Mesh(new THREE.CircleGeometry(8.5, 40), new THREE.MeshStandardMaterial({ color: 0xd9f0e2, transparent: true, opacity: .12, side: THREE.DoubleSide, roughness: .05 }));
    lidTop.rotation.x = -Math.PI / 2; lidTop.position.y = 4.85; group.add(lidTop);

    const colonyColors = [0xb9ef52, 0xe4f8bf, 0xffd166, 0xdff4b0];
    const colonies = [];
    for (let i = 0; i < 9; i++) {
      const ang = Math.random() * Math.PI * 2;
      const r = 1.2 + Math.random() * 5.6;
      const scale = 0.4 + Math.random() * 0.7;
      const c = new THREE.Mesh(new THREE.SphereGeometry(scale, 14, 10), new THREE.MeshStandardMaterial({ color: colonyColors[i % colonyColors.length], roughness: .55 }));
      c.scale.y = 0.32;
      c.position.set(Math.cos(ang) * r, -0.5, Math.sin(ang) * r);
      group.add(c);
      colonies.push({ mesh: c, base: scale, speed: 0.3 + Math.random() * 0.4, phase: Math.random() * 10 });
    }

    const rodMat = new THREE.MeshStandardMaterial({ color: 0x1f6b44, roughness: .45 });
    for (let i = 0; i < 5; i++) {
      const rodGeo = THREE.CapsuleGeometry ? new THREE.CapsuleGeometry(0.16, 0.7, 4, 8) : new THREE.CylinderGeometry(0.16, 0.16, 1, 8);
      const rod = new THREE.Mesh(rodGeo, rodMat.clone());
      const ang = Math.random() * Math.PI * 2, r = Math.random() * 3;
      rod.position.set(Math.cos(ang) * r, -0.35, Math.sin(ang) * r);
      rod.rotation.set(Math.PI / 2, 0, Math.random() * Math.PI);
      group.add(rod);
    }

    return {
      group, dist: 22, update(t) {
        colonies.forEach(c => {
          const s = c.base * (0.92 + 0.08 * Math.sin(t * c.speed + c.phase));
          c.mesh.scale.set(s, 0.32, s);
        });
      }
    };
  },

  plasmid() {
    const group = new THREE.Group();
    const count = 40, radius = 7;
    const gapStart = 18, gapEnd = 22;
    const matA = new THREE.MeshStandardMaterial({ color: 0xb9ef52, roughness: .4 });
    const matB = new THREE.MeshStandardMaterial({ color: 0x3ab576, roughness: .4 });
    for (let i = 0; i < count; i++) {
      if (i >= gapStart && i <= gapEnd) continue;
      const a = (i / count) * Math.PI * 2;
      const wobble = Math.sin(a * 6) * 0.4;
      const pa = new THREE.Vector3(Math.cos(a) * radius, wobble, Math.sin(a) * radius);
      const pb = new THREE.Vector3(Math.cos(a) * (radius - 1.1), wobble, Math.sin(a) * (radius - 1.1));
      const sa = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matA); sa.position.copy(pa); group.add(sa);
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), matB); sb.position.copy(pb); group.add(sb);
      if (i % 2 === 0) group.add(cylinderBetween(pa, pb, 0.13, 0xdff4b0));
    }
    [gapStart - 1, gapEnd + 1].forEach(i => {
      const a = (i / count) * Math.PI * 2;
      const p = new THREE.Vector3(Math.cos(a) * radius, Math.sin(a * 6) * 0.4, Math.sin(a) * radius);
      const scissor = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.4, 4), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: .4 }));
      scissor.position.copy(p);
      scissor.lookAt(0, 0, 0);
      group.add(scissor);
    });
    return { group, dist: 22 };
  },

  network() {
    const group = new THREE.Group();
    const n = 26, radius = 7.5;
    const pts = fibonacciSphere(n, radius);
    const nodeMat = new THREE.MeshStandardMaterial({ color: 0xb9ef52, roughness: .4 });
    const lineMat = new THREE.LineBasicMaterial({ color: 0x6fae82, transparent: true, opacity: .55 });
    pts.forEach(p => { const s = new THREE.Mesh(new THREE.SphereGeometry(0.32, 10, 10), nodeMat); s.position.copy(p); group.add(s); });
    for (let i = 0; i < n; i++) {
      for (let k = 1; k <= 2; k++) {
        const j = (i + k) % n;
        const geo = new THREE.BufferGeometry().setFromPoints([pts[i], pts[j]]);
        group.add(new THREE.Line(geo, lineMat));
      }
    }
    const core = sphereMesh(1.4, 0xffffff, { opacity: .9 });
    group.add(core);
    return { group, dist: 20 };
  },

  reactor() {
    const group = new THREE.Group();
    const tank = new THREE.Mesh(new THREE.CylinderGeometry(5, 5, 15, 28, 1, true), new THREE.MeshStandardMaterial({ color: 0xbfe8d1, transparent: true, opacity: .25, side: THREE.DoubleSide, roughness: .15 }));
    group.add(tank);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(5.2, 5.2, 0.8, 28), new THREE.MeshStandardMaterial({ color: 0x2f7d4f, roughness: .5 }));
    cap.position.y = 7.4; group.add(cap);
    const base = cap.clone(); base.position.y = -7.4; group.add(base);
    const liquid = new THREE.Mesh(new THREE.CylinderGeometry(4.8, 4.8, 9, 28), new THREE.MeshStandardMaterial({ color: 0xb9ef52, transparent: true, opacity: .6, roughness: .3 }));
    liquid.position.y = -2; group.add(liquid);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 15, 10), new THREE.MeshStandardMaterial({ color: 0xe4f8bf, roughness: .3, metalness: .3 }));
    group.add(shaft);
    const blades = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.5, 0.4), new THREE.MeshStandardMaterial({ color: 0xe4f8bf, roughness: .3 }));
      blade.position.y = -1.5 + i * 2.5;
      blade.rotation.y = i * (Math.PI / 3);
      blades.add(blade);
    }
    shaft.add(blades);
    return { group, dist: 26, update(t) { blades.rotation.y = t * 2.4; } };
  },

  plant() {
    const group = new THREE.Group();
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.5, 14, 10), new THREE.MeshStandardMaterial({ color: 0x2f7d4f, roughness: .6 }));
    group.add(stem);
    for (let i = 0; i < 3; i++) {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(1.2 - i * 0.2, 1, 8), new THREE.MeshStandardMaterial({ color: 0x1f6b44, roughness: .5 }));
      cone.position.y = -7.3 - i * 0.5; cone.rotation.x = Math.PI;
      group.add(cone);
    }
    const leafPositions = [[2.5, 3, 0, 0.6], [-2.6, 4.5, 0.5, -0.6], [2.3, 6, -0.6, 0.5], [-2.4, 1.2, 0.6, -0.5], [2.6, -1, 0.3, 0.6]];
    leafPositions.forEach(([x, y, rz, ry]) => {
      const leaf = new THREE.Mesh(new THREE.SphereGeometry(1.6, 10, 10), new THREE.MeshStandardMaterial({ color: 0xb9ef52, roughness: .5 }));
      leaf.scale.set(1, 0.35, 0.6);
      leaf.position.set(x, y, 0);
      leaf.rotation.z = rz; leaf.rotation.y = ry;
      group.add(leaf);
    });
    const dnaGroup = new THREE.Group();
    const matA = new THREE.MeshStandardMaterial({ color: 0xdff4b0, roughness: .4 });
    const matB = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .4 });
    for (let i = 0; i < 22; i++) {
      const t = i / 21; const angle = t * Math.PI * 2 * 2.2; const y = t * 13 - 6.5;
      const pa = new THREE.Vector3(Math.cos(angle) * 0.9, y, Math.sin(angle) * 0.9);
      const pb = new THREE.Vector3(Math.cos(angle + Math.PI) * 0.9, y, Math.sin(angle + Math.PI) * 0.9);
      const sa = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matA); sa.position.copy(pa); dnaGroup.add(sa);
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), matB); sb.position.copy(pb); dnaGroup.add(sb);
    }
    group.add(dnaGroup);
    return { group, dist: 24 };
  },

  labtech() {
    // Microscópio — representa tecnologia laboratorial e métodos de bancada
    const group = new THREE.Group();
    const metal = new THREE.MeshStandardMaterial({ color: 0xdff4b0, roughness: .3, metalness: .45 });
    const dark = new THREE.MeshStandardMaterial({ color: 0x1f6b44, roughness: .4, metalness: .25 });

    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.8, 1, 24), dark);
    base.position.y = -8; group.add(base);

    const arm = new THREE.Mesh(new THREE.BoxGeometry(1, 13, 1), metal);
    arm.position.set(0, -1.5, 0); group.add(arm);

    const stage = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 2.6, 0.4, 24), new THREE.MeshStandardMaterial({ color: 0x89d9b3, roughness: .35 }));
    stage.position.y = -3.4; group.add(stage);

    const turret = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 0.9, 1, 16), new THREE.MeshStandardMaterial({ color: 0x3ab576, roughness: .3, metalness: .4 }));
    turret.position.y = -2.3; group.add(turret);
    const lens = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.3, 16), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: .3, metalness: .5 }));
    lens.position.y = -3.3; lens.rotation.x = Math.PI; group.add(lens);

    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.9, 6, 16), metal);
    tube.position.set(0, 4, 1.4); tube.rotation.x = 0.4; group.add(tube);
    const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 1.6, 16), dark);
    eyepiece.position.set(0, 7, 3.4); eyepiece.rotation.x = 0.4; group.add(eyepiece);

    const lightSrc = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 12), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xb9ef52, emissiveIntensity: .5, roughness: .2 }));
    lightSrc.position.y = -4.6; group.add(lightSrc);

    return { group, dist: 26, update(t) { lightSrc.scale.setScalar(1 + Math.sin(t * 2) * 0.08); } };
  },

  appliedbio() {
    // Núcleo com projetos integrados orbitando — saúde, agro e indústria
    const group = new THREE.Group();
    group.add(sphereMesh(2.2, 0xb9ef52, { metalness: .2, roughness: .3 }));

    const items = [];

    const healthGroup = new THREE.Group();
    const barMat = new THREE.MeshStandardMaterial({ color: 0xe25c4a, roughness: .4 });
    healthGroup.add(new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.55, 0.55), barMat));
    healthGroup.add(new THREE.Mesh(new THREE.BoxGeometry(0.55, 1.7, 0.55), barMat));
    group.add(healthGroup);
    items.push({ mesh: healthGroup, radius: 9, speed: .35, phase: 0, y: 1.2 });

    const leaf = new THREE.Mesh(new THREE.SphereGeometry(1.1, 14, 14), new THREE.MeshStandardMaterial({ color: 0x3ab576, roughness: .5 }));
    leaf.scale.set(1, 0.4, 0.7);
    group.add(leaf);
    items.push({ mesh: leaf, radius: 9, speed: .35, phase: Math.PI * 2 / 3, y: -0.8 });

    const indGroup = new THREE.Group();
    indGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.28, 8, 16), new THREE.MeshStandardMaterial({ color: 0xc9a84c, roughness: .4, metalness: .4 })));
    indGroup.add(sphereMesh(0.5, 0xc9a84c, { metalness: .4, roughness: .3 }));
    group.add(indGroup);
    items.push({ mesh: indGroup, radius: 9, speed: .35, phase: Math.PI * 4 / 3, y: 0.4 });

    return {
      group, dist: 24, update(t) {
        items.forEach(it => {
          const a = it.phase + t * it.speed;
          it.mesh.position.set(Math.cos(a) * it.radius, it.y, Math.sin(a) * it.radius);
          it.mesh.rotation.y = t;
        });
      }
    };
  },

  innovation() {
    // Barras de crescimento de mercado + lâmpada de inovação
    const group = new THREE.Group();
    const heights = [2, 3.5, 5, 7];
    heights.forEach((h, i) => {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.4, h, 1.4), new THREE.MeshStandardMaterial({ color: 0x3ab576, roughness: .45 }));
      bar.position.set((i - 1.5) * 2.3, h / 2 - 6, 0);
      group.add(bar);
    });

    const bulbPos = new THREE.Vector3(2.65, 4.6, 0);
    const bulbGlass = new THREE.Mesh(new THREE.SphereGeometry(2.2, 20, 20), new THREE.MeshStandardMaterial({ color: 0xffffff, transparent: true, opacity: .35, roughness: .1 }));
    bulbGlass.position.copy(bulbPos); group.add(bulbGlass);

    const filament = new THREE.Mesh(new THREE.TorusKnotGeometry(0.75, 0.15, 60, 8), new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xffd166, emissiveIntensity: .6, roughness: .3 }));
    filament.position.copy(bulbPos); group.add(filament);

    const socket = new THREE.Mesh(new THREE.CylinderGeometry(0.9, 1.1, 1.2, 16), new THREE.MeshStandardMaterial({ color: 0xc9a84c, roughness: .4, metalness: .5 }));
    socket.position.set(bulbPos.x, bulbPos.y - 2.4, bulbPos.z); group.add(socket);

    return { group, dist: 26, update(t) { filament.rotation.y = t * .6; filament.rotation.x = t * .3; } };
  },

  dnarna() {
    // Imagem 3D complementar: dupla-hélice de DNA e fita simples de RNA lado a lado
    const group = new THREE.Group();

    const dnaGroup = new THREE.Group();
    const matA = new THREE.MeshStandardMaterial({ color: 0xb9ef52, roughness: .4 });
    const matB = new THREE.MeshStandardMaterial({ color: 0x3ab576, roughness: .4 });
    const dCount = 36, dRadius = 3.2, dHeight = 20, dTurns = 2.2;
    for (let i = 0; i < dCount; i++) {
      const t = i / (dCount - 1); const angle = t * Math.PI * 2 * dTurns; const y = t * dHeight - dHeight / 2;
      const pa = new THREE.Vector3(Math.cos(angle) * dRadius, y, Math.sin(angle) * dRadius);
      const pb = new THREE.Vector3(Math.cos(angle + Math.PI) * dRadius, y, Math.sin(angle + Math.PI) * dRadius);
      const sa = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), matA); sa.position.copy(pa); dnaGroup.add(sa);
      const sb = new THREE.Mesh(new THREE.SphereGeometry(0.4, 8, 8), matB); sb.position.copy(pb); dnaGroup.add(sb);
      if (i % 2 === 0) dnaGroup.add(cylinderBetween(pa, pb, 0.13, 0xdff4b0));
    }
    dnaGroup.position.x = -5.5;
    group.add(dnaGroup);

    const rnaGroup = new THREE.Group();
    const rnaMat = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: .4 });
    const baseMat = new THREE.MeshStandardMaterial({ color: 0xe4f8bf, roughness: .45 });
    const rCount = 30, rRadius = 2.4, rHeight = 20, rTurns = 1.6;
    let prevPoint = null;
    for (let i = 0; i < rCount; i++) {
      const t = i / (rCount - 1); const angle = t * Math.PI * 2 * rTurns; const y = t * rHeight - rHeight / 2;
      const p = new THREE.Vector3(Math.cos(angle) * rRadius, y, Math.sin(angle) * rRadius);
      const s = new THREE.Mesh(new THREE.SphereGeometry(0.42, 8, 8), rnaMat); s.position.copy(p); rnaGroup.add(s);
      if (prevPoint) rnaGroup.add(cylinderBetween(prevPoint, p, 0.15, 0xffe8ad));
      prevPoint = p;
      if (i % 2 === 0) {
        const dir = p.clone().normalize();
        const basePt = p.clone().add(dir.multiplyScalar(1.6));
        const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 8, 8), baseMat); b.position.copy(basePt); rnaGroup.add(b);
        rnaGroup.add(cylinderBetween(p, basePt, 0.1, 0xffffff));
      }
    }
    rnaGroup.position.x = 5.5;
    group.add(rnaGroup);

    return { group, dist: 30 };
  },

};

/* ---------------------------------------------------------------
   Scene wrapper: renderer, camera, lights, drag-to-rotate, autorotate
---------------------------------------------------------------- */
class Scene3D {
  constructor(canvas, spec) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(42, 4 / 3, 0.1, 200);
    this.camera.position.set(0, 0, spec.dist);
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    this.defaultDist = spec.dist;
    this.autoRotate = true;

    this.scene.add(new THREE.HemisphereLight(0xdff4c8, 0x0b2417, 1.0));
    const dir = new THREE.DirectionalLight(0xffffff, 1.1); dir.position.set(6, 8, 10); this.scene.add(dir);
    const rim = new THREE.PointLight(0xb9ef52, 0.9, 60); rim.position.set(-8, -4, 8); this.scene.add(rim);

    this.built = spec.build();
    this.scene.add(this.built.group);

    this.dragging = false;
    this.lastX = 0; this.lastY = 0;
    this.rotX = 0.15; this.rotY = 0.4;
    this.lastInteraction = 0;
    this.visible = false;

    canvas.addEventListener('pointerdown', e => { this.dragging = true; this.lastX = e.clientX; this.lastY = e.clientY; canvas.setPointerCapture(e.pointerId); });
    canvas.addEventListener('pointermove', e => {
      if (!this.dragging) return;
      const dx = e.clientX - this.lastX, dy = e.clientY - this.lastY;
      this.rotY += dx * 0.008; this.rotX += dy * 0.008;
      this.rotX = Math.max(-1.2, Math.min(1.2, this.rotX));
      this.lastX = e.clientX; this.lastY = e.clientY;
      this.lastInteraction = performance.now();
    });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => canvas.addEventListener(ev, () => { this.dragging = false; }));

    this.resize();
    new ResizeObserver(() => this.resize()).observe(canvas);
    new IntersectionObserver(entries => { entries.forEach(en => { this.visible = en.isIntersecting; }); }, { threshold: 0.05 }).observe(canvas);
  }
  resize() {
    const w = this.canvas.clientWidth, h = this.canvas.clientHeight;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Mantém os modelos inteiros visíveis em telas estreitas e aproveita melhor telas largas.
    const aspect = w / h;
    const fit = aspect < 1 ? Math.min(1.55, 1 / Math.max(.62, aspect)) : 1;
    this.camera.position.z = this.defaultDist * fit;
    this.camera.updateProjectionMatrix();
  }
  frame(t) {
    if (!this.visible || this.paused) return;
    const idle = performance.now() - this.lastInteraction > 900;
    if (idle && !this.dragging && this.autoRotate) this.rotY += 0.0035;
    this.built.group.rotation.set(this.rotX, this.rotY, 0);
    if (this.built.update) this.built.update(t);
    this.renderer.render(this.scene, this.camera);
  }
}

// Ferramentas educativas para examinar a estrutura com precisão.
Scene3D.prototype.zoom = function(direction) {
  const next = this.camera.position.z * (direction === 'in' ? .83 : 1.2);
  this.camera.position.z = Math.max(this.defaultDist * .55, Math.min(this.defaultDist * 1.8, next));
};
Scene3D.prototype.reset = function() {
  this.rotX = .15; this.rotY = .4; this.camera.position.z = this.defaultDist;
  this.lastInteraction = performance.now();
};
/* ---------------------------------------------------------------
   Build DOM cards + instantiate scenes
   Cada imagem 3D só é criada (e só fica interativa) depois que o aluno
   conclui a aula do módulo correspondente na Apostila.
   O conteúdo complementar (DNA e RNA) fica sempre liberado.
---------------------------------------------------------------- */
const container = document.getElementById('modules');
const scenes = [];
const viewers = []; // { modulo, viewer, canvas, type, scene, card }
let currentFilter = 'all';

function criarOverlayBloqueio(modulo) {
  const ov = document.createElement('div');
  ov.className = 'viewer-locked';
  ov.innerHTML = `
    <i class="ti ti-lock"></i>
    <strong>Próxima descoberta</strong>
    <span class="locked-msg"></span>
    <a href="apostila.html" class="locked-link">Ir para a Apostila</a>`;
  return ov;
}

function registrarViewer(modulo, viewer, canvas, type) {
  const overlay = criarOverlayBloqueio(modulo);
  viewer.appendChild(overlay);
  viewers.push({ modulo, viewer, canvas, type, overlay, scene: null });
}

MODULES.forEach((m, idx) => {
  const card = document.createElement('article');
  card.className = 'module-card';
  card.dataset.module = String(idx + 1);

  card.innerHTML = `
    <div class="viewer">
      <canvas aria-label="Visualização tridimensional interativa do ${m.title}"></canvas>
      <span class="degree">${String(idx + 1).padStart(2, '0')} / 12</span>
      <span class="hint"><i class="ti ti-hand-move"></i> Arraste para girar</span>
      <div class="viewer-controls" aria-label="Controles da visualização">
        <button type="button" data-viewer-action="out" title="Afastar" aria-label="Afastar modelo"><i class="ti ti-minus"></i></button>
        <button type="button" data-viewer-action="reset" title="Centralizar" aria-label="Redefinir posição"><i class="ti ti-refresh"></i></button>
        <button type="button" data-viewer-action="in" title="Aproximar" aria-label="Aproximar modelo"><i class="ti ti-plus"></i></button>
      </div>
    </div>
    <div class="module-body">
      <div class="module-topline"><span class="module-kicker">EXPERIÊNCIA ${String(idx + 1).padStart(2, '0')}</span><span class="module-state"></span></div>
      <h3>${m.title}</h3>
      <p>${m.desc}</p>
      <div class="module-examples"><strong>Exemplos:</strong> ${m.examples}</div>
      <div class="module-bottom"><span class="module-progress"></span><a href="apostila.html" class="module-action">Ver aulas <i class="ti ti-arrow-right"></i></a></div>
    </div>`;
  container.appendChild(card);
  registrarViewer(idx + 1, card.querySelector('.viewer'), card.querySelector('canvas'), m.type);
  const viewer = viewers[viewers.length - 1];
  viewer.card = card;
  card.querySelectorAll('[data-viewer-action]').forEach(btn => btn.addEventListener('click', () => {
    if (!viewer.scene || !moduloLiberadoNaDimensao(viewer.modulo)) return;
    const action = btn.dataset.viewerAction;
    if (action === 'reset') viewer.scene.reset(); else viewer.scene.zoom(action);
  }));
});

const complementaryCanvas = document.getElementById('complementaryCanvas');
if (complementaryCanvas) {
  // Conteúdo complementar: sempre liberado, não depende de nenhuma aula.
  const built = BUILDERS.dnarna();
  scenes.push(new Scene3D(complementaryCanvas, { dist: built.dist, build: () => built }));
}

function atualizarLiberacoes() {
  let liberadas = 0;

  viewers.forEach(v => {
    const liberado = moduloLiberadoNaDimensao(v.modulo);
    v.viewer.classList.toggle('is-locked', !liberado);
    v.card.classList.toggle('module-unlocked', liberado);
    v.card.querySelector('.module-state').textContent = liberado ? (DIMENSAO_DEMOS_INICIAIS.includes(v.modulo) ? 'Demo disponível' : 'Desbloqueado') : 'Bloqueado';
    const { feitas, total } = progressoDoModulo(v.modulo);
    v.card.querySelector('.module-progress').textContent = DIMENSAO_DEMOS_INICIAIS.includes(v.modulo) && !feitas ? 'Acesso inicial • explore livremente' : total ? `${feitas} de ${total} aulas concluídas` : 'Prossiga pela apostila';
    v.card.hidden = currentFilter === 'unlocked' ? !liberado : currentFilter === 'locked' ? liberado : false;

    if (liberado) {
      liberadas++;
      if (!v.scene) {
        const built = BUILDERS[v.type]();
        v.scene = new Scene3D(v.canvas, { dist: built.dist, build: () => built });
        scenes.push(v.scene);
      }
      v.scene.paused = false;
    } else {
      if (v.scene) v.scene.paused = true; // aula foi desmarcada: congela a cena
      const { feitas, total } = progressoDoModulo(v.modulo);
      const msg = v.overlay.querySelector('.locked-msg');
      const alvo = DIMENSAO_REGRA_LIBERACAO === 'qualquer' ? 'uma aula' : 'todas as aulas';
      msg.textContent = total
        ? `Conclua ${alvo} do Módulo ${v.modulo} (${feitas}/${total} concluídas).`
        : `Conclua ${alvo} do Módulo ${v.modulo} na Apostila para liberar.`;
    }
  });

  const resumo = document.getElementById('dimensaoResumo');
  if (resumo) {
    const modulosLiberados = MODULES.filter((_, i) => moduloLiberadoNaDimensao(i + 1)).length;
    resumo.innerHTML = `<i class="ti ti-sparkles"></i> ${modulosLiberados} de ${MODULES.length} experiências disponíveis. Continue estudando na <a href="apostila.html">Apostila</a> para ampliar seu laboratório.`;
    const available = document.getElementById('dimensaoDisponiveis');
    const pending = document.getElementById('dimensaoPendentes');
    const bar = document.getElementById('dimensaoBarra');
    if (available) available.textContent = String(modulosLiberados);
    if (pending) pending.textContent = String(MODULES.length - modulosLiberados);
    if (bar) bar.style.width = `${100 * modulosLiberados / MODULES.length}%`;
    const meter = document.querySelector('.dimension-meter');
    if (meter) meter.setAttribute('aria-valuenow', String(modulosLiberados));
  }
}

document.querySelectorAll('[data-dimension-filter]').forEach(button => {
  button.addEventListener('click', () => {
    currentFilter = button.dataset.dimensionFilter;
    document.querySelectorAll('[data-dimension-filter]').forEach(b => {
      const selected = b === button;
      b.classList.toggle('filter-active', selected);
      b.setAttribute('aria-pressed', String(selected));
    });
    atualizarLiberacoes();
  });
});
atualizarLiberacoes();
// Atualiza se o progresso mudar em outra aba ou ao voltar para esta página.
window.addEventListener('storage', e => { if (e.key === CHAVE_AULAS_CONCLUIDAS) atualizarLiberacoes(); });
window.addEventListener('pageshow', atualizarLiberacoes);
document.addEventListener('visibilitychange', () => { if (!document.hidden) atualizarLiberacoes(); });

let clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  scenes.forEach(s => s.frame(t));
}
animate();
