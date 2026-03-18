const CRASH_THRESHOLD = 2;
const BASE_VARIANCE = 0.01;

function generateCrashPoint() {
  const HOUSE_EDGE = 0.02;
  const random = Math.random();

  if (random > HOUSE_EDGE) {
    return 1 + Math.log(random / (1 - HOUSE_EDGE)) / Math.log(1.1);
  }

  return 1 + (Math.random() * 0.5);
}

export class GameEngine {
  constructor() {
    this.currentMultiplier = 1.0;
    this.crashPoint = generateCrashPoint();
    this.isRunning = false;
    this.startTime = null;
    this.animationId = null;
  }

  start(callback) {
    this.isRunning = true;
    this.startTime = Date.now();
    this.currentMultiplier = 1.0;
    this.crashPoint = generateCrashPoint();
    this.animate(callback);
  }

  animate(callback) {
    if (!this.isRunning) return;

    const elapsed = Date.now() - this.startTime;
    const elapsedSeconds = elapsed / 1000;

    this.currentMultiplier = 1 + elapsedSeconds * 0.5;

    if (this.currentMultiplier >= this.crashPoint) {
      this.crash(callback);
    } else {
      callback({ multiplier: this.currentMultiplier, crashed: false });
      this.animationId = requestAnimationFrame(() => this.animate(callback));
    }
  }

  crash(callback) {
    this.isRunning = false;
    this.currentMultiplier = 0;
    callback({ multiplier: this.currentMultiplier, crashed: true, crashPoint: this.crashPoint });
  }

  cashout(callback) {
    if (!this.isRunning) return null;

    this.isRunning = false;
    const payout = this.currentMultiplier;
    callback({ multiplier: payout, crashed: false, cashedOut: true });
    return payout;
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  }

  reset() {
    this.stop();
    this.currentMultiplier = 1.0;
    this.crashPoint = generateCrashPoint();
  }
}

export function calculatePayout(betAmount, multiplier) {
  return Math.round(betAmount * multiplier * 100) / 100;
}
