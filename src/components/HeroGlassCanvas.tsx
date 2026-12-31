import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

/**
 * Reusable module-scope math helpers to avoid per-frame GC allocations.
 */
const _vecTiltTarget = new THREE.Vector2();

interface GlassCardRig {
  group: THREE.Group;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseRotX: number;
  baseRotY: number;
  baseRotZ: number;
  floatAmp: number;
  floatSpeed: number;
  floatPhase: number;
  parallaxFactor: number;
  tiltFactor: number;
}

function detectSoftwareWebGL(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl =
      (probe.getContext('webgl2') as WebGL2RenderingContext | null) ||
      (probe.getContext('webgl') as WebGLRenderingContext | null);
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const hw = width / 2;
  const hh = height / 2;
  const r = Math.min(radius, hw * 0.4, hh * 0.4);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hh);
  shape.lineTo(hw - r, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + r);
  shape.lineTo(hw, hh - r);
  shape.quadraticCurveTo(hw, hh, hw - r, hh);
  shape.lineTo(-hw + r, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - r);
  shape.lineTo(-hw, -hh + r);
  shape.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return shape;
}

function buildGlassCardGroup(
  width: number,
  height: number,
  radius: number,
  glassMat: THREE.MeshPhysicalMaterial,
  frameMat: THREE.MeshStandardMaterial,
  accentMat: THREE.MeshStandardMaterial,
  geometriesToDispose: THREE.BufferGeometry[],
  showAccentBar: boolean
): THREE.Group {
  const group = new THREE.Group();

  // 1. Primary silhouette: beveled frosted glass slab
  const slabShape = createRoundedRectShape(width, height, radius);
  const slabGeo = new THREE.ExtrudeGeometry(slabShape, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.035,
    bevelSegments: 3,
    curveSegments: 10,
  });
  slabGeo.center();
  geometriesToDispose.push(slabGeo);
  const slabMesh = new THREE.Mesh(slabGeo, glassMat);
  slabMesh.renderOrder = 2;
  group.add(slabMesh);

  // 2. Secondary read: precision navy/silver perimeter rim frame
  const outerShape = createRoundedRectShape(width + 0.06, height + 0.06, radius + 0.02);
  const innerHole = createRoundedRectShape(width - 0.04, height - 0.04, Math.max(0.04, radius - 0.02));
  outerShape.holes.push(innerHole);
  const frameGeo = new THREE.ExtrudeGeometry(outerShape, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 1,
    curveSegments: 10,
  });
  frameGeo.center();
  geometriesToDispose.push(frameGeo);
  const frameMesh = new THREE.Mesh(frameGeo, frameMat);
  frameMesh.position.z = 0.055;
  frameMesh.renderOrder = 1;
  group.add(frameMesh);

  // 3. Accent detail: subtle brand amber bar echoing route/quote card horizon
  const barWidth = width * (showAccentBar ? 0.42 : 0.28);
  const barHeight = 0.055;
  const barShape = createRoundedRectShape(barWidth, barHeight, barHeight / 2);
  const barGeo = new THREE.ExtrudeGeometry(barShape, {
    depth: 0.018,
    bevelEnabled: false,
    curveSegments: 6,
  });
  barGeo.center();
  geometriesToDispose.push(barGeo);
  const barMesh = new THREE.Mesh(barGeo, showAccentBar ? accentMat : frameMat);
  barMesh.position.set(-width * 0.5 + barWidth * 0.5 + 0.28, height * 0.5 - 0.34, 0.085);
  group.add(barMesh);

  return group;
}

export default function HeroGlassCanvas() {
  const mountRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    // Probe WebGL availability safely
    const isSoftwareGl = detectSoftwareWebGL();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      return;
    }

    const isMobile = window.innerWidth < 768;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0xf8f7f3, 0);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || 640;
    renderer.setSize(width, height, false);
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.pointerEvents = 'none';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xf8f7f3, 10, 22);

    const camera = new THREE.PerspectiveCamera(42, Math.max(width, 1) / Math.max(height, 1), 0.1, 40);
    camera.position.set(0, 0, isMobile ? 9.8 : 8.4);

    // Procedural studio environment map for crisp frosted glass reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTarget = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envTarget.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // Warm/cool 3-point lighting rig
    const hemiLight = new THREE.HemisphereLight(0xf8f7f3, 0x0b1f3a, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xf8f7f3, 2.2);
    keyLight.position.set(6, 7, 8);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xffb81c, 1.8);
    rimLight.position.set(-7, -2, 4);
    scene.add(rimLight);

    // Shared brand materials (strictly 3 brand colours: #F8F7F3, #0B1F3A, #FFB81C)
    const glassLightMat = new THREE.MeshPhysicalMaterial({
      color: 0xf8f7f3,
      roughness: 0.24,
      metalness: 0.05,
      transmission: isSoftwareGl ? 0 : 0.72,
      thickness: 0.6,
      ior: 1.48,
      clearcoat: 0.9,
      clearcoatRoughness: 0.18,
      transparent: true,
      opacity: isSoftwareGl ? 0.56 : 0.9,
      depthWrite: false,
    });

    const glassTintMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1f3a,
      roughness: 0.34,
      metalness: 0.08,
      transmission: isSoftwareGl ? 0 : 0.35,
      thickness: 0.4,
      ior: 1.45,
      clearcoat: 0.7,
      clearcoatRoughness: 0.24,
      transparent: true,
      opacity: isSoftwareGl ? 0.14 : 0.2,
      depthWrite: false,
    });

    const frameMat = new THREE.MeshStandardMaterial({
      color: 0x0b1f3a,
      roughness: 0.42,
      metalness: 0.62,
      transparent: true,
      opacity: 0.32,
    });

    const accentMat = new THREE.MeshStandardMaterial({
      color: 0xffb81c,
      roughness: 0.32,
      metalness: 0.45,
      transparent: true,
      opacity: 0.78,
    });

    const geometriesToDispose: THREE.BufferGeometry[] = [];
    const materialsToDispose: THREE.Material[] = [
      glassLightMat,
      glassTintMat,
      frameMat,
      accentMat,
    ];

    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const cardSpecs = isMobile
      ? [
          { w: 3.1, h: 2.0, x: -1.6, y: 1.85, z: -1.2, rx: 0.08, ry: 0.22, rz: -0.09, amp: 0.18, spd: 0.65, ph: 0.0, pf: 0.25, tf: 0.12, tint: false, accent: true },
          { w: 2.7, h: 1.7, x: 1.75, y: 0.25, z: -0.5, rx: -0.06, ry: -0.25, rz: 0.08, amp: 0.16, spd: 0.55, ph: 1.8, pf: 0.35, tf: 0.16, tint: true, accent: false },
          { w: 2.4, h: 1.4, x: -1.1, y: -2.05, z: -1.8, rx: 0.05, ry: 0.16, rz: 0.05, amp: 0.14, spd: 0.48, ph: 3.2, pf: 0.2, tf: 0.1, tint: false, accent: true },
        ]
      : [
          { w: 3.8, h: 2.35, x: -4.2, y: 1.75, z: -1.3, rx: 0.08, ry: 0.28, rz: -0.07, amp: 0.2, spd: 0.58, ph: 0.0, pf: 0.55, tf: 0.22, tint: false, accent: true },
          { w: 3.3, h: 2.1, x: 4.15, y: 1.35, z: -0.6, rx: -0.06, ry: -0.32, rz: 0.06, amp: 0.18, spd: 0.64, ph: 1.4, pf: 0.72, tf: 0.26, tint: true, accent: false },
          { w: 2.9, h: 1.8, x: -3.2, y: -1.7, z: -2.2, rx: 0.04, ry: 0.2, rz: 0.08, amp: 0.16, spd: 0.46, ph: 2.7, pf: 0.35, tf: 0.15, tint: true, accent: true },
          { w: 3.5, h: 2.0, x: 3.4, y: -1.85, z: -1.5, rx: -0.09, ry: -0.22, rz: -0.05, amp: 0.22, spd: 0.52, ph: 4.1, pf: 0.48, tf: 0.19, tint: false, accent: true },
          { w: 2.5, h: 1.45, x: 0.15, y: 2.35, z: -3.1, rx: 0.1, ry: 0.12, rz: -0.03, amp: 0.14, spd: 0.42, ph: 5.0, pf: 0.25, tf: 0.12, tint: false, accent: false },
        ];

    const rigs: GlassCardRig[] = cardSpecs.map((spec) => {
      const group = buildGlassCardGroup(
        spec.w,
        spec.h,
        0.22,
        spec.tint ? glassTintMat : glassLightMat,
        frameMat,
        accentMat,
        geometriesToDispose,
        spec.accent
      );
      group.position.set(spec.x, spec.y, spec.z);
      group.rotation.set(spec.rx, spec.ry, spec.rz);
      rootGroup.add(group);
      return {
        group,
        baseX: spec.x,
        baseY: spec.y,
        baseZ: spec.z,
        baseRotX: spec.rx,
        baseRotY: spec.ry,
        baseRotZ: spec.rz,
        floatAmp: spec.amp,
        floatSpeed: spec.spd,
        floatPhase: spec.ph,
        parallaxFactor: spec.pf,
        tiltFactor: spec.tf,
      };
    });

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Cursor tracking (desktop only)
    const pointerTarget = new THREE.Vector2(0, 0);
    const pointerCurrent = new THREE.Vector2(0, 0);
    const onPointerMove = (e: PointerEvent) => {
      if (isMobile) return;
      const nx = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
      const ny = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
      pointerTarget.set(THREE.MathUtils.clamp(nx, -1, 1), THREE.MathUtils.clamp(ny, -1, 1));
    };
    const onPointerLeave = () => {
      pointerTarget.set(0, 0);
    };

    if (!isMobile) {
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerleave', onPointerLeave, { passive: true });
    }

    // Resize observer
    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || 640;
      camera.aspect = Math.max(w, 1) / Math.max(h, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(w, h, false);
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Pause rendering when hero is off-screen
    let isVisible = true;
    let disposed = false;
    let frameId = 0;
    const timer = new THREE.Timer();
    timer.connect(document);

    const afterDraw = (cb: () => void) => {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    };

    const tick = (timestamp?: number) => {
      if (disposed || !isVisible) return;
      timer.update(timestamp);
      const delta = Math.min(timer.getDelta(), 0.05);
      const elapsed = timer.getElapsed();

      _vecTiltTarget.set(
        isMobile ? 0 : pointerTarget.x,
        isMobile ? 0 : pointerTarget.y
      );
      pointerCurrent.x = THREE.MathUtils.damp(pointerCurrent.x, _vecTiltTarget.x, 3.2, delta);
      pointerCurrent.y = THREE.MathUtils.damp(pointerCurrent.y, _vecTiltTarget.y, 3.2, delta);

      for (let i = 0; i < rigs.length; i++) {
        const rig = rigs[i];
        const driftY = Math.sin(elapsed * rig.floatSpeed + rig.floatPhase) * rig.floatAmp;
        const driftX = Math.cos(elapsed * (rig.floatSpeed * 0.7) + rig.floatPhase) * (rig.floatAmp * 0.45);

        rig.group.position.x = rig.baseX + driftX + pointerCurrent.x * rig.parallaxFactor;
        rig.group.position.y = rig.baseY + driftY - pointerCurrent.y * rig.parallaxFactor * 0.65;
        rig.group.position.z = rig.baseZ;

        rig.group.rotation.x =
          rig.baseRotX +
          Math.sin(elapsed * 0.4 + rig.floatPhase) * 0.04 +
          pointerCurrent.y * rig.tiltFactor;
        rig.group.rotation.y =
          rig.baseRotY +
          Math.cos(elapsed * 0.35 + rig.floatPhase) * 0.05 +
          pointerCurrent.x * rig.tiltFactor;
        rig.group.rotation.z = rig.baseRotZ;
      }

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(() => tick());
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const nowVisible = entries[0]?.isIntersecting ?? true;
              if (nowVisible && !isVisible) {
                isVisible = true;
                timer.reset();
                tick();
              } else if (!nowVisible) {
                isVisible = false;
                cancelAnimationFrame(frameId);
                window.clearTimeout(frameId);
              }
            },
            { threshold: 0.02 }
          )
        : null;
    observer?.observe(container);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      timer.dispose();
      observer?.disconnect();
      window.removeEventListener('resize', onResize);
      if (!isMobile) {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerleave', onPointerLeave);
      }
      geometriesToDispose.forEach((g) => g.dispose());
      materialsToDispose.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div
      ref={mountRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full overflow-hidden"
    />
  );
}
