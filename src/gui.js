// gui: lil-gui panel (hidden by default, 'G' toggles). Controls wired in later stages.
import GUI from 'lil-gui';

export function create(scene, opts = {}) {
  const { disabled = false } = opts;
  const gui = new GUI({ title: 'Lumen Shore' });
  gui.hide();

  const onKey = (e) => {
    if (disabled || e.repeat) return;
    if (e.key === 'g' || e.key === 'G') gui._hidden ? gui.show() : gui.hide();
  };
  window.addEventListener('keydown', onKey);

  return {
    gui,
    uniforms: {},
    update(time, dt) {},
    dispose() {
      window.removeEventListener('keydown', onKey);
      gui.destroy();
    },
  };
}
