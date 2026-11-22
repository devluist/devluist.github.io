// Particles: bursts, smoke and embers.
// Mixed into Game.prototype by engine.js; `this` is the Game instance.

export const FxMethods = {
  smoke(x, y, color = '#8b95a1', size = 8, rise = 0) {
    if (this.reducedMotion) return;
    this.particles.push({ x, y, vx: (Math.random() - .5) * 30, vy: -(rise || 35 + Math.random() * 35), life: 1.8 + Math.random() * 1.4, color, size, smoke: true });
  },

  updateParticles(dt) {
    this.particles.forEach(particle => {
      particle.x += particle.vx * dt; particle.y += particle.vy * dt; particle.life -= dt;
      if (particle.smoke) particle.size += 18 * dt; else if (particle.ember) particle.vy += 60 * dt; else particle.vy += 500 * dt;
    });
    this.particles = this.particles.filter(particle => particle.life > 0);
  },

  burst(x, y, color, count = 10) {
    if (this.reducedMotion) return;
    for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: (Math.random() - .5) * 260, vy: -Math.random() * 220, life: .5 + Math.random() * .4, color });
  },

  drawParticles(ctx) {
    for (const particle of this.particles) {
      const size = particle.size || 6;
      ctx.globalAlpha = particle.smoke ? Math.max(0, Math.min(1, particle.life) * .6) : Math.max(0, Math.min(1, particle.life * 2));
      ctx.fillStyle = particle.color; ctx.fillRect(particle.x - size / 2, particle.y - size / 2, size, size);
    }
    ctx.globalAlpha = 1;
  }
};
