import Lenis from './vendor/lenis/lenis.mjs';
import { MAX_WALK_SPEED, WALK_ACCELERATION } from './movement.js';

const MIN_Y = 850;
const MAX_Y = 2020;
const CENTER_X = 195;
const MAX_SCROLL_LEAD = 110;
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));

// Lenis owns a real, invisible scroll range. Its eased position drives the
// drawn world; the scene and its accessible buttons never move in the DOM.
export class WorldScroll {
  constructor(app, stage) {
    this.app = app;
    this.active = false;
    this.syncing = false;
    this.centering = false;
    this.pending = 0;
    this.generation = 0;
    this.speed = 0;
    this.targetY = app.actor.y;
    this.lastTime = null;

    this.wrapper = document.createElement('div');
    this.wrapper.className = 'journey-scroll';
    this.wrapper.setAttribute('aria-hidden', 'true');
    this.wrapper.tabIndex = -1;
    this.content = document.createElement('div');
    this.content.className = 'journey-scroll-content';
    this.content.style.height = `calc(100% + ${MAX_Y - MIN_Y}px)`;
    this.wrapper.append(this.content);
    stage.prepend(this.wrapper);

    this.lenis = new Lenis({
      wrapper: this.wrapper,
      content: this.content,
      eventsTarget: stage,
      autoRaf: false,
      smoothWheel: true,
      lerp: 0.085,
      syncTouch: true,
      syncTouchLerp: 0.09,
      touchInertiaExponent: 1.28,
      wheelMultiplier: 0.85,
      touchMultiplier: 0.85,
      overscroll: false,
      stopInertiaOnNavigate: true,
      virtualScroll: data => this.input(data),
    });
    this.unsubscribe = this.lenis.on('scroll', instance => this.follow(instance));
    this.onPageHide = () => this.cancel();
    window.addEventListener('pagehide', this.onPageHide);
  }

  get enabled() {
    return this.app.state.scene === 'world' && !this.app.state.panel;
  }

  get quiet() {
    return this.app.quiet || this.lenis.prefersReducedMotion;
  }

  raf(time, alreadyWalked = 0) {
    const dt = this.lastTime === null ? 0 : Math.min(0.04, (time - this.lastTime) / 1000);
    this.lastTime = time;
    this.lenis.raf(time);
    if (!this.active || this.centering || !this.enabled) return;

    // Limit queued travel as well as the visible pace, so a fast wheel or
    // swipe cannot leave the character walking long after the gesture ends.
    const bounded = this.boundedTarget(this.lenis.targetScroll);
    if (Math.abs(bounded - this.lenis.targetScroll) > 0.1) {
      this.lenis.scrollTo(bounded, { force: true });
    }
    const actor = this.app.actor;
    const delta = this.targetY - actor.y;
    if (this.quiet) {
      actor.y = this.targetY;
      actor.stride = 0;
      this.speed = 0;
      return;
    }
    if (Math.abs(delta) < 0.01) {
      this.speed = 0;
      return;
    }
    const desired = Math.sign(delta) * Math.min(MAX_WALK_SPEED, Math.sqrt(2 * WALK_ACCELERATION * Math.abs(delta)));
    this.speed += clamp(desired - this.speed, -WALK_ACCELERATION * dt, WALK_ACCELERATION * dt);
    const budget = Math.max(0, MAX_WALK_SPEED * dt - alreadyWalked);
    let step = clamp(this.speed * dt, -budget, budget);
    if (step * delta > 0 && Math.abs(step) > Math.abs(delta)) {
      step = delta;
      this.speed = 0;
    }
    actor.x = CENTER_X;
    actor.y = clamp(actor.y + step, MIN_Y, MAX_Y);
    actor.distance += Math.abs(step);
    if (Math.abs(step) > 0.001) actor.dir = step < 0 ? 'up' : 'down';
    actor.stride = clamp(Math.abs(this.speed) / 50, 0, 1);
  }

  boundedTarget(target) {
    if (this.quiet) return clamp(target, 0, MAX_Y - MIN_Y);
    const current = MAX_Y - this.app.actor.y;
    return clamp(target, Math.max(0, current - MAX_SCROLL_LEAD), Math.min(MAX_Y - MIN_Y, current + MAX_SCROLL_LEAD));
  }

  cancel() {
    this.active = false;
    this.centering = false;
    this.pending = 0;
    this.generation++;
    this.speed = 0;
    this.targetY = this.app.actor.y;
    this.lenis.reset();
    this.lenis.stop();
  }

  sync() {
    this.cancel();
    this.align();
  }

  align() {
    this.syncing = true;
    this.lenis.start();
    this.lenis.options.lerp = this.quiet ? 1 : 0.085;
    this.lenis.options.syncTouchLerp = this.quiet ? 1 : 0.09;
    this.lenis.scrollTo(MAX_Y - this.app.actor.y, { immediate: true, force: true });
    this.syncing = false;
    if (!this.enabled) this.lenis.stop();
  }

  input(data) {
    const { deltaY, event } = data;
    if (!this.enabled || event.ctrlKey) return false;
    if (this.quiet && event.type === 'touchend') {
      this.lenis.reset();
      return false;
    }
    if (!deltaY || event.type === 'touchstart') return true;

    // After visiting a doorway, walk back to the open central lane before
    // resuming scrolling. This avoids snapping sideways through buildings.
    if (this.centering || Math.abs(this.app.actor.x - CENTER_X) > 0.75) {
      if (event.cancelable) event.preventDefault();
      if (event.type !== 'touchend') this.queueCenter(deltaY);
      return false;
    }
    this.begin();
    data.deltaY = this.boundedTarget(this.lenis.targetScroll + deltaY) - this.lenis.targetScroll;
    return true;
  }

  begin() {
    if (this.active) return;
    this.align();
    this.app.actor.stop();
    this.app.renderer.selected = null;
    this.active = true;
  }

  queueCenter(delta) {
    this.pending = clamp(this.pending + delta, -350, 350);
    if (this.centering) return;
    this.active = false;
    this.app.renderer.selected = null;
    this.lenis.stop();
    this.centering = true;
    const generation = ++this.generation;
    const found = this.app.moveTo(
      { x: CENTER_X, y: this.app.actor.y },
      () => {
        if (!this.centering || generation !== this.generation || !this.enabled) return;
        const amount = this.pending;
        this.pending = 0;
        this.centering = false;
        this.begin();
        this.lenis.scrollTo(this.boundedTarget(this.lenis.targetScroll + amount), { immediate: this.quiet });
      },
      { scroll: true },
    );
    if (!found) this.sync();
  }

  // Mouse dragging and keyboard arrows use the same eased scroll position.
  nudge(delta) {
    if (!this.enabled) return;
    if (this.centering || Math.abs(this.app.actor.x - CENTER_X) > 0.75) {
      this.queueCenter(delta);
      return;
    }
    this.begin();
    this.lenis.scrollTo(this.boundedTarget(this.lenis.targetScroll + delta), { immediate: this.quiet });
  }

  follow(instance) {
    if (this.syncing || !this.active || !this.enabled || this.centering) return;
    this.targetY = clamp(MAX_Y - instance.animatedScroll, MIN_Y, MAX_Y);
  }

  destroy() {
    this.cancel();
    this.unsubscribe();
    this.lenis.destroy();
    this.wrapper.remove();
    window.removeEventListener('pagehide', this.onPageHide);
  }
}
