export class CircuitBreaker {
  constructor(failureThreshold = 3, cooldownPeriodMs = 30000) {
    this.failureThreshold = failureThreshold;
    this.cooldownPeriodMs = cooldownPeriodMs;
    this.failures = 0;
    this.state = 'CLOSED';
    this.lastStateChange = Date.now();
  }

  async execute(asyncFunction) {
    if (this.state === 'OPEN') {
      if (Date.now() - this.lastStateChange > this.cooldownPeriodMs) {
        this.state = 'HALF-OPEN';
      } else {
        throw new Error('CircuitBreaker: System endpoint suspended due to consecutive upstream failures.');
      }
    }

    try {
      const result = await asyncFunction();
      this.reset();
      return result;
    } catch (error) {
      this.recordFailure();
      throw error;
    }
  }

  recordFailure() {
    this.failures += 1;
    if (this.failures >= this.failureThreshold) {
      this.state = 'OPEN';
      this.lastStateChange = Date.now();
      console.error(`[CIRCUIT BREAKER] High error rate detected. Switched to OPEN state.`);
    }
  }

  reset() {
    this.failures = 0;
    this.state = 'CLOSED';
  }
}
