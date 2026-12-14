// Reference solution: a tiny event emitter.
// on: O(1)  trigger: O(k) for k handlers  off: O(1)  Space: O(total handlers)
class Events {
  constructor() {
    this.events = {};
  }

  // Register an event handler
  on(eventName, callback) {
    if (!this.events[eventName]) this.events[eventName] = [];
    this.events[eventName].push(callback);
  }

  // Trigger all callbacks associated with a given eventName
  trigger(eventName) {
    const handlers = this.events[eventName] || [];
    for (const cb of handlers) cb();
  }

  // Remove all event handlers associated with the given eventName
  off(eventName) {
    delete this.events[eventName];
  }
}

module.exports = Events;
