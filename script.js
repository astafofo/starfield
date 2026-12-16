(() => {
  const canvas = document.querySelector("#sky");
  const context = canvas.getContext("2d");
  const density = document.querySelector("#density");
  const speed = document.querySelector("#speed");
  const densityValue = document.querySelector("#density-value");
  const speedValue = document.querySelector("#speed-value");
  const pointer = { x: -1000, y: -1000 };
  const ripples = [];
  let stars = [];
  let width = 0;
  let height = 0;
  let pixelRatio = 1;
  let desiredCount = Number(density.value);
  let drift = Number(speed.value) / 10;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * pixelRatio;
    canvas.height = height * pixelRatio;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    stars = Array.from({ length: desiredCount }, () => ({
      x: Math.random() * width, y: Math.random() * height,
      radius: Math.random() * 1.4 + 0.25, alpha: Math.random() * 0.65 + 0.2,
      phase: Math.random() * Math.PI * 2, velocity: Math.random() * 0.32 + 0.06
    }));
  }

  function frame(time) {
    context.clearRect(0, 0, width, height);
    for (const star of stars) {
      star.phase += 0.008;
      star.y += star.velocity * drift;
      if (star.y > height + 2) { star.y = -2; star.x = Math.random() * width; }
      const dx = star.x - pointer.x;
      const dy = star.y - pointer.y;
      const distance = Math.sqrt(dx * dx + dy * dy);
      let x = star.x;
      let y = star.y;
      let glow = 0;
      if (distance < 110) {
        const push = (110 - distance) / 110;
        x += dx / (distance || 1) * push * 13;
        y += dy / (distance || 1) * push * 13;
        glow = push * 0.55;
      }
      context.beginPath();
      context.fillStyle = `rgba(218,231,255,${Math.min(1, star.alpha + Math.sin(star.phase + time * .0002) * .12 + glow)})`;
      context.arc(x, y, star.radius + glow, 0, Math.PI * 2);
      context.fill();
    }
    for (let index = ripples.length - 1; index >= 0; index -= 1) {
      const ripple = ripples[index];
      ripple.radius += 1.8;
      ripple.alpha -= 0.012;
      context.beginPath();
      context.strokeStyle = `rgba(244,201,138,${Math.max(0, ripple.alpha)})`;
      context.lineWidth = 1;
      context.arc(ripple.x, ripple.y, ripple.radius, 0, Math.PI * 2);
      context.stroke();
      if (ripple.alpha <= 0) ripples.splice(index, 1);
    }
    requestAnimationFrame(frame);
  }

  window.addEventListener("resize", resize);
  window.addEventListener("pointermove", event => { pointer.x = event.clientX; pointer.y = event.clientY; });
  window.addEventListener("pointerleave", () => { pointer.x = -1000; pointer.y = -1000; });
  window.addEventListener("pointerdown", event => {
    ripples.push({ x: event.clientX, y: event.clientY, radius: 2, alpha: 0.7 });
  });
  density.addEventListener("input", () => {
    desiredCount = Number(density.value);
    densityValue.textContent = String(desiredCount);
    resize();
  });
  speed.addEventListener("input", () => {
    drift = Number(speed.value) / 10;
    speedValue.textContent = `${drift.toFixed(1)}×`;
  });
  document.querySelector("#fullscreen").addEventListener("click", async event => {
    try {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen();
      else await document.exitFullscreen();
      event.currentTarget.setAttribute("aria-label", document.fullscreenElement ? "Exit fullscreen" : "Enter fullscreen");
    } catch (error) {
      event.currentTarget.title = `Fullscreen unavailable: ${error.message}`;
    }
  });
  resize();
  requestAnimationFrame(frame);
})();
