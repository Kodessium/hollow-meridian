// What has to be done before somebody sees the open country, but not before they sit in the train: how the props come to rest, the paths through the town, the birds, the washing on the lines. In the dark of the tunnel it is done a little in every picture; whoever goes straight into the open waits for all of it.
const L = [];
export const chores = {
  /** the scene, and what is told of everything that a chore hangs into it */ scene: null, fresh() { },
  get left() { return L.length; },
  /** work: a function that does it, or a generator that rests between two pieces of it. They are done in the order in which they were asked for */ add(work) { L.push({ work, run: null }); },
  /** works for so many milliseconds; true when nothing is left */
  tend(ms) { const till = performance.now() + ms; while (L.length) { const j = L[0], C = this.scene.children, n = C.length; let done = true; try { j.run ??= j.work(); done = j.run?.next ? j.run.next().done : true; } catch (e) { console.error('chore', e); } if (done) L.shift(); for (let i = n; i < C.length; i++) this.fresh(C[i]); if (performance.now() >= till) break; } return !L.length; },
  /** all that is left, at once */ now() { this.tend(Infinity); },
  /** the same with rests, so that the page goes on answering */ async calm(ms = 30) { while (!this.tend(ms)) await new Promise(r => setTimeout(r)); } };
