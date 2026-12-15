// post: composer, bloom, output, vignette. Stub: renders directly for now.

export function create(scene, opts = {}) {
  const { renderer, camera } = opts;
  const uniforms = {};
  return {
    uniforms,
    render() {
      renderer.render(scene, camera);
    },
    setSize(w, h) {},
    update(time, dt) {},
    dispose() {},
  };
}
