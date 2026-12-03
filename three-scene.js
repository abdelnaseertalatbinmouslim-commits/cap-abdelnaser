// 3D ambient background (Three.js): floating wireframe shapes + starfield.
// Pure decoration: transparent canvas behind everything, parallax from the
// same --px/--py vars fx.js already maintains (mouse + gyro). Fails silent.
(function () {
  try {
    if (!window.THREE) return;
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var cv = document.getElementById('bg3d');
    if (!cv) return;
    var renderer = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.5));
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(55, innerWidth / innerHeight, 0.1, 100);
    cam.position.z = 9;

    // starfield points (gold + cyan)
    function stars(n, color, size, spread) {
      var g = new THREE.BufferGeometry();
      var pos = new Float32Array(n * 3);
      for (var i = 0; i < n * 3; i++) pos[i] = (Math.random() - 0.5) * spread;
      g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      return new THREE.Points(g, new THREE.PointsMaterial({ color: color, size: size, transparent: true, opacity: 0.85 }));
    }
    var s1 = stars(260, 0xffc83d, 0.05, 26), s2 = stars(260, 0x27e1ff, 0.04, 30);
    scene.add(s1); scene.add(s2);

    // hero shapes
    var ico = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.7, 0),
      new THREE.MeshBasicMaterial({ color: 0xffc83d, wireframe: true, transparent: true, opacity: 0.5 })
    );
    ico.position.set(4.6, 1.4, 0);
    var tor = new THREE.Mesh(
      new THREE.TorusGeometry(1.25, 0.3, 10, 40),
      new THREE.MeshBasicMaterial({ color: 0x27e1ff, wireframe: true, transparent: true, opacity: 0.4 })
    );
    tor.position.set(-5.0, -1.6, -1);
    var oct = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.8, 0),
      new THREE.MeshBasicMaterial({ color: 0xff3d8b, wireframe: true, transparent: true, opacity: 0.45 })
    );
    oct.position.set(-3.6, 2.4, -2);
    scene.add(ico); scene.add(tor); scene.add(oct);

    function size() { renderer.setSize(innerWidth, innerHeight); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
    addEventListener('resize', size); size();

    var cs = getComputedStyle(document.documentElement);
    function loop(t) {
      requestAnimationFrame(loop);
      if (document.hidden || document.body.classList.contains('lite')) return;
      var px = parseFloat(cs.getPropertyValue('--px')) || 0;
      var py = parseFloat(cs.getPropertyValue('--py')) || 0;
      var time = t * 0.001;
      ico.rotation.x = time * 0.25; ico.rotation.y = time * 0.35;
      ico.position.y = 1.4 + Math.sin(time * 0.8) * 0.25;
      tor.rotation.x = time * 0.3; tor.rotation.y = time * 0.22;
      oct.rotation.y = time * 0.5; oct.rotation.z = time * 0.3;
      s1.rotation.y = time * 0.012; s2.rotation.y = -time * 0.009;
      cam.position.x += (px * 1.6 - cam.position.x) * 0.04;
      cam.position.y += (-py * 1.2 - cam.position.y) * 0.04;
      cam.lookAt(0, 0, 0);
      renderer.render(scene, cam);
    }
    requestAnimationFrame(loop);
  } catch (e) { /* decoration only — never break the site */ }
})();
