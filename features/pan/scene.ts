import { createProgram } from '../../shared/light/gl.ts';
import { stage } from '../../shared/light/stage.ts';
import { isStill } from '../../shared/light/still.ts';
import { oxideRamp } from '../../shared/light/temper.ts';
import { panShader } from './shader.ts';

const finished = 60;
const startsWhenShown = 0.4;

export const cook = (canvas: HTMLCanvasElement): void => {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false });
  if (!gl) {
    throw new Error('The browser has no WebGL.');
  }
  const pan = createProgram(gl, panShader);
  let clock = isStill.matches ? finished : 0;
  let pixelScale = 1;
  let isShown = false;
  new IntersectionObserver(
    ([entry], watcher) => {
      if (entry?.isIntersecting) {
        isShown = true;
        watcher.disconnect();
      }
    },
    { threshold: startsWhenShown },
  ).observe(canvas);

  stage(canvas, {
    resize: ({ width, height, scale }) => {
      pixelScale = scale;
      canvas.width = Math.round(width * scale);
      canvas.height = Math.round(height * scale);
      gl.viewport(0, 0, canvas.width, canvas.height);
    },
    draw: (seconds) => {
      clock = isStill.matches ? finished : clock + (isShown ? seconds : 0);
      const { width, height } = canvas;
      pan.use();
      gl.uniform3fv(pan.at('ramp'), oxideRamp);
      gl.uniform2f(pan.at('size'), width, height);
      gl.uniform2f(pan.at('middle'), width / 2, height / 2);
      gl.uniform1f(pan.at('reach'), Math.min(width * 0.435, height * 0.42));
      gl.uniform1f(pan.at('clock'), clock);
      gl.uniform1f(pan.at('scale'), pixelScale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  });
};
