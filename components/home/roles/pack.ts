import * as THREE from "three";

// Turns the stage's shapes into plain arrays that can cross from a worker to the page, and back into
// shapes there. The arrays are handed over rather than copied, so nothing is done twice.

type Attribute = { array: THREE.TypedArray; itemSize: number; normalized: boolean };
type Shape = {
  index: THREE.TypedArray | null;
  attributes: Record<string, Attribute>;
  groups: { start: number; count: number; materialIndex?: number }[];
  sphere: [x: number, y: number, z: number, radius: number] | null;
};

// Marks a packed shape apart from the groups the shapes come in.
const SHAPE = "$shape";

export function pack(value: unknown, transfer: Set<ArrayBuffer>): unknown {
  if (value instanceof THREE.BufferGeometry) {
    // three.js would otherwise work out each shape's bounds on the page before drawing it the first time.
    value.computeBoundingSphere();
    const attributes: Record<string, Attribute> = {};
    for (const [name, attribute] of Object.entries(value.attributes)) {
      if (!(attribute instanceof THREE.BufferAttribute)) throw new Error(`Can't pack ${name}`);
      attributes[name] = { array: attribute.array, itemSize: attribute.itemSize, normalized: attribute.normalized };
      transfer.add(attribute.array.buffer as ArrayBuffer);
    }
    const index = value.index?.array ?? null;
    if (index) transfer.add(index.buffer as ArrayBuffer);
    const sphere = value.boundingSphere;
    const shape: Shape = {
      index,
      attributes,
      groups: value.groups.map((group) => ({ ...group })),
      sphere: sphere ? [sphere.center.x, sphere.center.y, sphere.center.z, sphere.radius] : null,
    };
    return { [SHAPE]: shape };
  }
  if (Array.isArray(value)) return value.map((item) => pack(item, transfer));
  if (value && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, pack(item, transfer)]));
  }
  return value;
}

export function unpack(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(unpack);
  if (!value || typeof value !== "object") return value;
  if (SHAPE in value) {
    const shape = (value as { [SHAPE]: Shape })[SHAPE];
    const geometry = new THREE.BufferGeometry();
    for (const [name, { array, itemSize, normalized }] of Object.entries(shape.attributes)) {
      geometry.setAttribute(name, new THREE.BufferAttribute(array, itemSize, normalized));
    }
    if (shape.index) geometry.setIndex(new THREE.BufferAttribute(shape.index, 1));
    shape.groups.forEach(({ start, count, materialIndex }) => geometry.addGroup(start, count, materialIndex));
    if (shape.sphere) {
      const [x, y, z, radius] = shape.sphere;
      geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(x, y, z), radius);
    }
    return geometry;
  }
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, unpack(item)]));
}
