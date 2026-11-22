export class Input {
  constructor() {
    this.keys = { left: false, right: false, jump: false, ability: false };
    this.pressed = { jump: false, ability: false };
    this.mapping = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right', Space: 'jump', ArrowUp: 'jump', KeyW: 'jump', KeyX: 'ability', KeyE: 'ability' };
    window.addEventListener('keydown', event => {
      if (event.target instanceof HTMLElement && ['BUTTON', 'A', 'INPUT', 'TEXTAREA', 'DIALOG'].includes(event.target.tagName)) return;
      const control = this.mapping[event.code];
      if (!control) return;
      event.preventDefault();
      if (!this.keys[control]) this.pressed[control] = true;
      this.keys[control] = true;
    });
    window.addEventListener('keyup', event => {
      const control = this.mapping[event.code];
      if (!control) return;
      this.keys[control] = false;
    });
    document.querySelectorAll('[data-control]').forEach(button => {
      const control = button.dataset.control;
      const down = event => {
        event.preventDefault();
        button.setPointerCapture?.(event.pointerId);
        if (!this.keys[control]) this.pressed[control] = true;
        this.keys[control] = true;
        button.classList.add('active');
      };
      const up = event => {
        event.preventDefault();
        this.keys[control] = false;
        button.classList.remove('active');
      };
      button.addEventListener('pointerdown', down);
      button.addEventListener('pointerup', up);
      button.addEventListener('pointercancel', up);
      button.addEventListener('lostpointercapture', up);
    });
    window.addEventListener('blur', () => this.clear());
  }
  consume(control) { const value = this.pressed[control]; this.pressed[control] = false; return value; }
  clear() { Object.keys(this.keys).forEach(key => { this.keys[key] = false; this.pressed[key] = false; }); document.querySelectorAll('[data-control]').forEach(button => button.classList.remove('active')); }
}
