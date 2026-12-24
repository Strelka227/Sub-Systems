/* ============================================================
   MAGI SYSTEMS // SYNC TEST SOUND  (work in progress)
   The framework only: it knows which sound belongs to every
   moment of a test, but there are no sounds yet. To finish it,
   make nsPlaySound / nsSoundStop real and set NS_SOUND_READY.
   ============================================================ */

const NS_SOUND_READY = false;     // while false the menu shows WIP and ON is locked
let nsSoundOn = false;

// name is one of: start, advance, retreat, pass, fail, FULL, PARTIAL, FAILED
function nsPlaySound(name) {}

// Called on ABORT and when sound is switched off.
function nsSoundStop() {}

// Called by sync.js each time the front moves from `prev` to `step`.
function nsSoundStep(prev, step) {
  if (!nsSoundOn || step === prev) return;
  const id = NS_ORDER[step];
  if (id === 'start') nsPlaySound('start');
  else if (id === 'end') nsPlaySound(nsVerdict());
  else if (id.startsWith('cp')) nsPlaySound(nsCheckpointFails(id.slice(2) - 1) ? 'fail' : 'pass');
  else nsPlaySound(step > prev ? 'advance' : 'retreat');
}

function nsSetSound(on) {
  if (on && !NS_SOUND_READY) return;
  nsSoundOn = on;
  if (!on) nsSoundStop();
  nsOpenSub(null);
  nsRender();
}
