      });
      gl.linkProgram(next);
      if (!gl.getProgramParameter(next, gl.LINK_STATUS)) throw new Error('Shader linking failed');
      nextTexture = gl.createTexture();
      // WebGL allocation can fail even though lib.dom declares a non-null result.
      // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition
      if (!nextTexture) throw new Error('Texture allocation failed');
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, nextTexture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        field.noiseWidth,
        field.noiseHeight,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        createFluidNoise(),
      );
      if (gl.getError() !== gl.NO_ERROR) throw new Error('Texture upload failed');
      release();
      texture = nextTexture;
      nextTexture = null;
      program = next;
      next = null;
      lost = false;
      measure();
      request(true);
    } catch {
      if (next) gl.deleteProgram(next);
      if (nextTexture) gl.deleteTexture(nextTexture);
      release();
      lost = true;
    } finally {
      shaders.forEach((shader) => {
        gl.deleteShader(shader);
      });
    }
  }
  const visibility = () => {
    stop();
    request(true);
  };
  const recolor = () => {
    request(true);
  };
  const contextLost = (event: Event) => {
    event.preventDefault();
    stop();
    lost = true;
    program = null;
    texture = null;
    uniforms.clear();
    delete host.dataset.fluidReady;
  };
  const contextRestored = () => {
    if (!disposed) {
      lost = false;
      initialize();
    }
  };
  function emit(x: number, y: number, strength = 1, size = 1) {
    if (![x, y, strength, size].every(Number.isFinite)) return;
    const now = win.performance.now();
    if (moving() && lastTime) time += Math.max(0, (now - lastTime) / 1000) * tuning.speed * 4;
    lastTime = now;
    const drop = {
      birth: time,
      x: Math.max(-1, Math.min(2, x)),
      y: Math.max(-1, Math.min(2, y)),
      strength: Math.max(0, Math.min(2, strength)),
      size: Math.max(0.25, Math.min(4, size)),
    };
    emissions.push(drop);
    // The rebound jet of a large drop falls back and sends a weaker, shorter trailing ring.
    if (drop.size >= field.reboundSize)
      emissions.push({
        ...drop,
        birth: time + field.reboundDelay * Math.sqrt(drop.size),
        strength: drop.strength * 0.55,
        size: drop.size * 0.5,
      });
    while (emissions.length > 72) emissions.shift();
    request(true);
  }
  const pointerDown = (event: PointerEvent) => {
    if (
      !tuning.interactive ||
      tuning.interactionStrength === 0 ||
      !visible() ||
      (forcedPause ?? tuning.paused) ||
      motion.matches ||
      tuning.speed === 0 ||
      event.defaultPrevented ||
      event.button !== 0 ||
      !event.isPrimary
    )
      return;
    const target = event.target;
    if (
      target instanceof win.Element &&
      target.closest(
        'a,button,input,textarea,select,summary,[role="button"],[contenteditable]:not([contenteditable="false"])',
      )
    )
      return;
    const bounds = host.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    emit(
      Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
      Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
      tuning.interactionStrength,
    );
  };
  const resize = new win.ResizeObserver(measure);
  resize.observe(host);
  const intersection = new win.IntersectionObserver(([entry]) => {
    if (inView !== entry.isIntersecting) {
      inView = entry.isIntersecting;
      visibility();
    }
  });
  intersection.observe(host);
  const observer = new win.MutationObserver(recolor);
  for (let node: HTMLElement | null = host; node; node = node.parentElement)
    observer.observe(node, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] });
  doc.addEventListener('visibilitychange', visibility);
  motion.addEventListener('change', visibility);
  scheme.addEventListener('change', recolor);
  win.addEventListener('resize', measure);
  canvas.addEventListener('webglcontextlost', contextLost);
  canvas.addEventListener('webglcontextrestored', contextRestored);
  host.addEventListener('pointerdown', pointerDown);
  initialize();
  return {
    update(next: FluidRipplesTuning) {
      const normalized = normalizeFluidRipples(next);
      if (normalized.paused !== tuning.paused) forcedPause = null;
      if (normalized.typing !== tuning.typing) emissions.length = 0;
      tuning = normalized;
      stop();
      measure();
      request(true);
    },
    reset() {
      time = 0;
      emissions.length = 0;
      stop();
      request(true);
    },
    seek(seconds: number) {
      if (Number.isFinite(seconds)) {
        time = Math.max(0, seconds) * tuning.speed * 4;
        stop();
        request(true);
      }
    },
    pause() {
      forcedPause = true;
      stop();
      request(true);
    },
    play() {
      forcedPause = false;
      stop();
      request(true);
    },
    rippleAt: emit,
    dispose() {
      if (disposed) return;
      disposed = true;
      stop();
      resize.disconnect();
      intersection.disconnect();
      observer.disconnect();
      doc.removeEventListener('visibilitychange', visibility);
      motion.removeEventListener('change', visibility);
      scheme.removeEventListener('change', recolor);
      win.removeEventListener('resize', measure);
      canvas.removeEventListener('webglcontextlost', contextLost);
      canvas.removeEventListener('webglcontextrestored', contextRestored);
      host.removeEventListener('pointerdown', pointerDown);
      colorProbe.remove();
      release();
      delete host.dataset.fluidTheme;
    },
  };
}
