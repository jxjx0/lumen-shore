// gui: lil-gui panel (hidden by default, 'G' toggles). Controls are added as modules land.
import GUI from 'lil-gui';

export function create(scene, opts = {}) {
  const { config, disabled = false, sky } = opts;
  const gui = new GUI({ title: 'Lumen Shore' });
  gui.hide();

  if (sky) {
    gui
      .add(config.lighting, 'moonBrightness', 0, 3, 0.01)
      .name('moon brightness')
      .onChange((v) => sky.setMoonBrightness(v));
  }
  if (scene.fog) {
    gui
      .add(config.fog, 'density', 0, 0.05, 0.001)
      .name('fog density')
      .onChange((v) => (scene.fog.density = v));
  }

  const onKey = (e) => {
    if (disabled || e.repeat) return;
    if (e.key === 'g' || e.key === 'G') gui._hidden ? gui.show() : gui.hide();
  };
  window.addEventListener('keydown', onKey);

  return {
    gui,
    uniforms: {},
    update() {},
    dispose() {
      window.removeEventListener('keydown', onKey);
      gui.destroy();
    },
  };
}
