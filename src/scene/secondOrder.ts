// A value that follows a moving target like a small spring-damper: `frequency`
// (Hz) is how quickly it answers, `damping` how much it wobbles (below 1 it
// overshoots), and `response` how it starts (above 1 it leaps ahead of the
// target, below 0 it first moves the wrong way, like a wind-up).
export function createSecondOrder(initial: number, frequency: number, damping: number, response: number) {
  const w = 2 * Math.PI * frequency;
  const k1 = damping / (Math.PI * frequency);
  const k2 = 1 / (w * w);
  const k3 = (response * damping) / w;
  let value = initial;
  let speed = 0;
  let previous = initial;
  return {
    get value() {
      return value;
    },
    update(dt: number, target: number) {
      if (!(dt > 0)) return value;
      const targetSpeed = (target - previous) / dt;
      previous = target;
      // Long steps are cut into short ones, and the spring kept stiff enough for them, so it never blows up.
      const steps = Math.ceil(dt / (1 / 120));
      const h = dt / steps;
      const stiff = Math.max(k2, (h * h) / 2 + (h * k1) / 2, h * k1);
      for (let i = 0; i < steps; i++) {
        value += h * speed;
        speed += (h * (target + k3 * targetSpeed - value - k1 * speed)) / stiff;
      }
      return value;
    },
  };
}
