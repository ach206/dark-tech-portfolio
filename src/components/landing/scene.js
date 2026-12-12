import * as THREE from "three";
import { crafts } from "../../data/studio";
import { clamp, dayTotal, lerp, smooth } from "./shared";

// One fixed, transparent canvas draws two things on top of the page:
//   1. the stone: the studio's logo in 3D, pinned to whichever DOM "slot" is
//      on screen (the O in the hero, or the big mark in the footer)
//   2. the shards: one per day in the activity chart. They orbit the stone,
//      then fly into their squares in the chart as it scrolls up.
// The world is 10 units tall, so DOM pixels convert to world units directly.

const WORLD = 10;
const FOV = 20;

// Radius, band width and swing of each ring, traced from the logo.
const RINGS = [
	{ r: 0.935, w: 0.15, depth: 0.26, swing: 0.34, axis: [1, 0.6, 0] },
	{ r: 0.8, w: 0.045, depth: 0.14, swing: 0.95, axis: [0.3, 1, 0] },
	{ r: 0.725, w: 0.05, depth: 0.14, swing: 1.1, axis: [1, -0.2, 0] },
	{ r: 0.61, w: 0.1, depth: 0.2, swing: 1.05, axis: [-0.5, 1, 0] },
];

// The crystal: each facet is a window onto bands of colored light deeper inside,
// so the pattern slides as it turns.
const CRYSTAL_VERTEX = /* glsl */ `
	varying vec3 vLocal;
	varying vec3 vNormalView;
	varying vec3 vViewLocal;
	void main() {
		vLocal = position;
		vNormalView = normalize(normalMatrix * normal);
		vec4 view = modelViewMatrix * vec4(position, 1.0);
		vViewLocal = normalize(transpose(mat3(modelViewMatrix)) * -view.xyz);
		gl_Position = projectionMatrix * view;
	}
`;
const CRYSTAL_FRAGMENT = /* glsl */ `
	uniform vec3 uMint;
	uniform vec3 uLilac;
	uniform vec3 uEmber;
	uniform float uTime;
	varying vec3 vLocal;
	varying vec3 vNormalView;
	varying vec3 vViewLocal;

	vec3 spectrum(float t) {
		t = fract(t) * 3.0;
		vec3 a = mix(uMint, uLilac, smoothstep(0.0, 1.0, t));
		vec3 b = mix(a, uEmber, smoothstep(1.0, 2.0, t));
		return mix(b, uMint, smoothstep(2.0, 3.0, t));
	}

	void main() {
		vec3 n = normalize(vNormalView);
		vec3 light = vec3(0.0);
		for (int i = 0; i < 4; i++) {
			float depth = float(i) * 0.16;
			vec3 p = vLocal - vViewLocal * depth;
			float shape = p.y * 1.5 + abs(p.x) + abs(p.z);
			float band = 0.5 + 0.5 * cos(shape * 15.0 - uTime * 0.7 + float(i) * 1.7);
			vec3 hue = spectrum(shape * 0.55 + n.x * 0.35 + depth + uTime * 0.03);
			light += hue * pow(band, 3.0) * (0.75 - depth);
		}
		float key = max(dot(n, normalize(vec3(-0.6, 0.5, 0.6))), 0.0);
		light *= 0.35 + key * 1.1;
		float glare = pow(max(dot(n, normalize(vec3(-0.35, 0.3, 0.9))), 0.0), 24.0);
		light += glare * 0.35;
		gl_FragColor = vec4(light, 1.0);
		#include <colorspace_fragment>
	}
`;

const ringGeometry = ({ r, w, depth }) => {
	const bevel = Math.min(w, depth) * 0.3;
	const [x0, x1, y] = [r - w / 2, r + w / 2, depth / 2];
	const profile = [
		[x0, -y + bevel],
		[x0, y - bevel],
		[x0 + bevel, y],
		[x1 - bevel, y],
		[x1, y - bevel],
		[x1, -y + bevel],
		[x1 - bevel, -y],
		[x0 + bevel, -y],
		[x0, -y + bevel],
	].map(([a, b]) => new THREE.Vector2(a, b));
	return new THREE.LatheGeometry(profile, 180).rotateX(Math.PI / 2);
};

// A dark photo studio with colored softboxes, for the metal to reflect.
const buildEnvironment = (renderer) => {
	const studio = new THREE.Scene();
	const box = new THREE.BoxGeometry();
	const add = (color, power, position, size) => {
		const material = new THREE.MeshBasicMaterial({
			color: new THREE.Color(color).multiplyScalar(power),
			side: THREE.DoubleSide,
		});
		const panel = new THREE.Mesh(box, material);
		panel.position.set(...position);
		panel.scale.set(...size);
		panel.lookAt(0, 0, 0);
		studio.add(panel);
	};
	add("#39413f", 1, [0, 0, 0], [40, 40, 40]);
	add("#ffffff", 9, [0, 9, 5], [9, 2.2, 0.1]);
	add("#ffffff", 3, [-3, 2, 11], [1.2, 9, 0.1]);
	add(crafts.web.color, 7, [-10, 1, 3], [5, 9, 0.1]);
	add(crafts.ux.color, 7, [10, 4, 2], [4, 8, 0.1]);
	add(crafts.ai.color, 9, [5, -9, 4], [9, 4, 0.1]);
	add(crafts.ux.color, 3, [-4, -6, -9], [8, 4, 0.1]);

	const generator = new THREE.PMREMGenerator(renderer);
	const target = generator.fromScene(studio, 0.015);
	generator.dispose();
	studio.traverse((o) => o.material && o.material.dispose());
	box.dispose();
	return target;
};

export const createScene = ({
	canvas,
	heroSlot,
	footerSlot,
	grid,
	days,
	colors,
	reducedMotion,
}) => {
	const renderer = new THREE.WebGLRenderer({
		canvas,
		alpha: true,
		antialias: true,
		powerPreference: "high-performance",
	});
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.25;

	const scene = new THREE.Scene();
	const environment = buildEnvironment(renderer);
	scene.environment = environment.texture;
	const distance = WORLD / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
	const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 80);
	camera.position.z = distance;

	/* ---------- Stone ---------- */

	const stone = new THREE.Group();
	scene.add(stone);

	const metal = new THREE.MeshPhysicalMaterial({
		color: "#e9eeec",
		metalness: 1,
		roughness: 0.2,
		iridescence: 0.6,
		iridescenceIOR: 1.6,
	});
	const rings = RINGS.map((config) => {
		const mesh = new THREE.Mesh(ringGeometry(config), metal);
		mesh.userData.axis = new THREE.Vector3(...config.axis).normalize();
		stone.add(mesh);
		return mesh;
	});

	const crystal = new THREE.ShaderMaterial({
		vertexShader: CRYSTAL_VERTEX,
		fragmentShader: CRYSTAL_FRAGMENT,
		uniforms: {
			uMint: { value: new THREE.Color(crafts.web.color) },
			uLilac: { value: new THREE.Color(crafts.ux.color) },
			uEmber: { value: new THREE.Color(crafts.ai.color) },
			uTime: { value: 0 },
		},
	});
	const pyramid = new THREE.Mesh(
		new THREE.ConeGeometry(0.78, 0.96, 4, 1).toNonIndexed(),
		crystal
	);
	pyramid.geometry.computeVertexNormals(); // hard facets
	const holder = new THREE.Group(); // flattens the pyramid whichever way it faces
	holder.add(pyramid);
	stone.add(holder);

	/* ---------- Shards ---------- */

	const shards = new THREE.InstancedMesh(
		new THREE.BoxGeometry(1, 1, 0.3),
		new THREE.MeshBasicMaterial({ toneMapped: false }),
		days.length
	);
	shards.frustumCulled = false;
	shards.visible = !reducedMotion;
	scene.add(shards);

	const setColors = (next) => {
		const color = new THREE.Color();
		next.forEach((hex, i) => shards.setColorAt(i, color.set(hex)));
		shards.instanceColor.needsUpdate = true;
	};
	setColors(colors);

	// Deterministic scatter, so the orbit looks the same on every visit.
	const noise = (i, salt) => {
		const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
		return x - Math.floor(x);
	};
	const orbits = days.map((day, i) => ({
		radius: 1.35 + noise(i, 1) ** 1.6 * 2.4,
		angle: noise(i, 2) * Math.PI * 2,
		speed: 0.05 + noise(i, 3) * 0.1,
		lift: (noise(i, 4) - 0.5) * 0.5,
		// Empty days stay invisible until they reach the chart.
		size: dayTotal(day) && 0.022 + (Math.min(dayTotal(day), 480) / 480) * 0.05,
		delay: (Math.floor(i / 7) / 53) * 0.6 + noise(i, 5) * 0.4,
		spin: noise(i, 6) * 6,
	}));

	/* ---------- Layout, read from the DOM ---------- */

	const cells = [...grid.querySelectorAll("[data-cell]")];
	let cellOffsets = [];
	let view = { width: 1, height: 1 };

	const resize = () => {
		view = { width: window.innerWidth, height: canvas.clientHeight };
		const limit = view.width < 800 ? 1.5 : 1.75;
		renderer.setPixelRatio(Math.min(window.devicePixelRatio, limit));
		renderer.setSize(view.width, view.height, false);
		camera.aspect = view.width / view.height;
		camera.updateProjectionMatrix();

		const origin = grid.getBoundingClientRect();
		cellOffsets = cells.map((cell) => {
			const rect = cell.getBoundingClientRect();
			return {
				x: rect.left - origin.left + rect.width / 2,
				y: rect.top - origin.top + rect.height / 2,
				size: rect.width,
			};
		});
	};
	const observer = new ResizeObserver(resize);
	observer.observe(grid);
	observer.observe(canvas);
	resize();

	const unit = () => WORLD / view.height;
	// How far the canvas itself has scrolled. Always 0 while it is fixed.
	let canvasTop = 0;
	const toWorldX = (px) => (px - view.width / 2) * unit();
	const toWorldY = (px) => (view.height / 2 - (px - canvasTop)) * unit();

	// Up top the canvas is fixed to the screen. Down at the footer it is parked
	// on the page instead, so the stone scrolls with the text around it rather
	// than chasing it a frame behind. The switch happens while both are hidden.
	let parked = false;
	const parkCanvas = (park, footer) => {
		if (park) {
			const page = canvas.offsetParent || canvas.parentElement;
			const pageBox = page.getBoundingClientRect();
			const center = footer.top + footer.height / 2 - pageBox.top;
			const top = Math.min(
				center - view.height / 2,
				pageBox.height - view.height
			);
			canvas.style.position = "absolute";
			canvas.style.inset = `${Math.round(top)}px 0 auto`;
		} else if (parked) {
			canvas.style.position = "";
			canvas.style.inset = "";
		}
		canvasTop = park ? canvas.getBoundingClientRect().top : 0;
		parked = park;
	};

	/* ---------- Frame ---------- */

	const pointer = { x: 0, y: 0 };
	const tilt = { x: 0, y: 0 };
	const onPointerMove = (event) => {
		pointer.x = (event.clientX / window.innerWidth) * 2 - 1;
		pointer.y = (event.clientY / window.innerHeight) * 2 - 1;
	};
	window.addEventListener("pointermove", onPointerMove, { passive: true });

	let kick = 0; // extra turns left to unwind after a click
	const pulse = () => {
		if (!reducedMotion) kick = Math.min(kick + 1, 3);
	};

	const landed = new Uint8Array(cells.length);
	const setLanded = (i, value) => {
		if (landed[i] === value) return;
		landed[i] = value;
		cells[i].style.opacity = value ? "" : "0";
	};
	const showAllCells = () => cells.forEach((cell) => (cell.style.opacity = ""));
	if (!reducedMotion) cells.forEach((cell) => (cell.style.opacity = "0"));

	const helper = new THREE.Object3D();
	const QUARTER = Math.PI / 2;
	let lock = 0; // 0 = swinging freely, 1 = locked into the flat logo
	let spin = 0; // the crystal's own steady rotation
	let restAt = null; // the flat face it settles on while locking

	const placeStone = (time, intro, delta) => {
		const hero = heroSlot.current.getBoundingClientRect();
		const footer = footerSlot.getBoundingClientRect();
		const useFooter = footer.top < view.height * 1.4;
		const slot = useFooter ? footer : hero;
		const scrolled = clamp(window.scrollY / (view.height * 0.6));

		if (useFooter !== parked) lock = 0;
		parkCanvas(useFooter, footer);

		// Arriving at the footer starts the lock; from there it runs on time, not
		// on scroll position, so it is smooth however jumpy the scrolling is.
		const arrived =
			useFooter && footer.top + footer.height * 0.5 < view.height * 0.85;
		if (reducedMotion) lock = useFooter ? 1 : 0;
		else lock = clamp(lock + (arrived ? delta : -delta) / 1.5);
		const open = useFooter
			? 1 - smooth(lock)
			: smooth(intro) * 0.75 + scrolled * 0.25;

		if (lock === 0) {
			restAt = null;
			spin += delta * 0.3;
		} else if (restAt === null) {
			restAt = Math.ceil(spin / QUARTER) * QUARTER;
		}
		const facing = restAt === null ? spin : lerp(spin, restAt, smooth(lock));

		const grow = useFooter ? 1 : 1 + smooth(scrolled) * 0.7;
		const radius = (slot.width / 2) * unit() * grow;
		// Drift towards the middle while growing, so it never leaves the screen.
		const slotX = slot.left + slot.width / 2;
		stone.position.set(
			toWorldX(
				useFooter
					? slotX
					: lerp(slotX, view.width * 0.6, smooth(scrolled))
			),
			toWorldY(slot.top + slot.height / 2),
			0
		);
		stone.scale.setScalar(Math.max(radius * lerp(0.7, 1, smooth(intro)), 0.001));
		stone.visible =
			slot.bottom + slot.height > 0 && slot.top - slot.height < view.height;

		tilt.x = lerp(tilt.x, pointer.x, 0.06);
		tilt.y = lerp(tilt.y, pointer.y, 0.06);
		const reach = 0.12 + open * 0.3;
		// Face the viewer, even from the edge of the screen, then lean to the cursor.
		stone.rotation.set(
			Math.atan2(stone.position.y, distance) + tilt.y * reach,
			Math.atan2(-stone.position.x, distance) + tilt.x * reach,
			0
		);

		const turn = smooth(kick % 1 || (kick ? 1 : 0)) * Math.PI * 2;
		rings.forEach((ring, i) => {
			const sway = Math.sin(time * (0.5 - i * 0.04) + i * 1.3 + 0.9);
			ring.setRotationFromAxisAngle(
				ring.userData.axis,
				open * RINGS[i].swing * sway + turn * (i % 2 ? -1 : 1)
			);
		});

		// The pyramid shrinks while the rings are moving so they can clear it.
		crystal.uniforms.uTime.value = time;
		// Locked, it sits flat in front of them so they never cut through it.
		holder.scale.z = lerp(0.3, 1, open);
		holder.position.z = lerp(0.36, 0, open);
		pyramid.scale.setScalar(lerp(1.05, 0.66, open));
		pyramid.position.y = lerp(-0.19, 0.02, open);
		pyramid.rotation.y = Math.PI / 4 + facing + turn;
		return { radius, centerX: stone.position.x, centerY: stone.position.y };
	};

	const placeShards = (time, intro, center) => {
		const rect = grid.getBoundingClientRect();
		const flight = clamp(
			(view.height * 1.02 - rect.top) / (view.height * 0.55)
		);
		const onScreen = rect.bottom > 0 && flight < 1;
		shards.visible = onScreen;
		if (!onScreen) {
			for (let i = 0; i < cells.length; i++) setLanded(i, 1);
			return;
		}

		const spread = center.radius * lerp(0.4, 1, smooth(intro));
		for (let i = 0; i < orbits.length; i++) {
			const orbit = orbits[i];
			const t = smooth(clamp(flight * 2 - orbit.delay));
			setLanded(i, t >= 1 ? 1 : 0);

			// A tilted belt around the stone.
			const angle = orbit.angle + time * orbit.speed;
			const x = Math.cos(angle) * orbit.radius * spread;
			const flat = Math.sin(angle) * orbit.radius * spread;
			const orbitX = center.centerX + x;
			const orbitY =
				center.centerY + flat * 0.42 + x * 0.22 + orbit.lift * spread;

			const cell = cellOffsets[i];
			helper.position.set(
				lerp(orbitX, toWorldX(rect.left + cell.x), t),
				lerp(orbitY, toWorldY(rect.top + cell.y), t),
				flat * 0.8 * (1 - t) + Math.sin(t * Math.PI) * 3
			);
			const tumble = (1 - t) * (orbit.spin + time * 0.6);
			helper.rotation.set(tumble, tumble * 0.7, 0);
			helper.scale.setScalar(
				t >= 1
					? 0.0001
					: lerp(
							orbit.size * center.radius * smooth(intro),
							cell.size * unit(),
							t
						)
			);
			helper.updateMatrix();
			shards.setMatrixAt(i, helper.matrix);
		}
		shards.instanceMatrix.needsUpdate = true;
	};

	let frame = 0;
	let last = performance.now();
	let elapsed = 0;
	let wasDrawing = true;

	const render = (now) => {
		frame = requestAnimationFrame(render);
		const delta = Math.min((now - last) / 1000, 0.05);
		last = now;
		elapsed += delta;
		kick = Math.max(0, kick - delta * 0.7);

		const time = reducedMotion ? 2 : elapsed;
		const intro = reducedMotion ? 1 : clamp((elapsed - 0.3) / 1.8);
		const center = placeStone(time, intro, reducedMotion ? 0 : delta);
		if (!reducedMotion) placeShards(time, intro, center);

		// Skip the GPU entirely while nothing is on screen.
		const drawing = stone.visible || shards.visible;
		if (drawing || wasDrawing) renderer.render(scene, camera);
		wasDrawing = drawing;
	};
	frame = requestAnimationFrame(render);

	const destroy = () => {
		cancelAnimationFrame(frame);
		observer.disconnect();
		window.removeEventListener("pointermove", onPointerMove);
		showAllCells();
		canvas.style.position = "";
		canvas.style.inset = "";
		rings.forEach((ring) => ring.geometry.dispose());
		[pyramid, shards].forEach((mesh) => mesh.geometry.dispose());
		[metal, crystal, shards.material].forEach((m) => m.dispose());
		shards.dispose();
		environment.dispose();
		renderer.dispose();
	};

	return { pulse, setColors, destroy };
};
