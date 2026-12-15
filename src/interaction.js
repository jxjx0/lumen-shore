// interaction: pointer -> raycast -> ripples / splash / firefly target. Stub.

export function create(scene, opts = {}) {
  const uniforms = {};
  return {
    uniforms,
    /** Trigger a ripple at world (x, z), as if the pointer touched there. */
    ripple(x, z) {},
    /** Trigger a splash at world (x, z). */
    splash(x, z) {},
    update(time, dt) {},
    dispose() {},
  };
}
