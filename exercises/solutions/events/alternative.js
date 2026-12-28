// Another way: one flat list of [name, callback] pairs.
// Time: O(1) for on, O(total handlers) for trigger and off.
// Space: O(total handlers).
// How to choose: the lists by name are better: trigger touches only the
// handlers it needs. The flat list is a fair first version when there are
// few handlers, and it keeps the order across all events.
class Events {
  constructor() {
    this.handlers = [];
  }

  on(eventName, callback) {
    this.handlers.push([eventName, callback]);
  }

  trigger(eventName) {
    for (const [name, callback] of [...this.handlers]) if (name === eventName) callback();
  }

  off(eventName) {
    this.handlers = this.handlers.filter(([name]) => name !== eventName);
  }
}

module.exports = Events;
