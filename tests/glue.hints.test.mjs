// The trail of lights (src/glue/hints.rules.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { trailTarget } from '../src/glue/hints.rules.js';

const steps = [{ id: 'a', at: 'village.arrival' }, { id: 'b', at: 'village.malva_door' }, { id: 'c', at: 'forest.ortica_hut' }, { id: 'n', at: null }];

test('chapters 0-1: always towards the step', () => {
  assert.equal(trailTarget({ chapter: 1, step: 'b', steps }), 'village.malva_door');
  assert.equal(trailTarget({ chapter: 0, step: 'n', steps }), null);
  assert.equal(trailTarget({ chapter: 1, step: 'zz', steps }), null, 'unknown step');
});
test('the arrival road: to the first card while only the Fool is found', () => {
  assert.equal(trailTarget({ chapter: 0, step: 'a', steps, found: ['m00'] }), 'village.road_card');
  assert.equal(trailTarget({ chapter: 0, step: 'a', steps, found: ['m00', 'm01'] }), 'village.arrival');
});
test('from chapter 2: only when asked', () => {
  assert.equal(trailTarget({ chapter: 2, step: 'c', steps }), null);
  assert.equal(trailTarget({ chapter: 2, step: 'c', steps, temp: true }), 'forest.ortica_hut');
});

test('the steps of the last part keep their lights on, without being asked', async () => {
  const { STEPS } = await import('../src/data/story/steps.js');
  for (const id of ['c3.edera', 'c3.jail', 'c3.court', 'f.dawn', 'f.last']) assert.equal(trailTarget({ chapter: 3, step: id, steps: STEPS }), STEPS.find((s) => s.id === id).at, id);
  assert.equal(trailTarget({ chapter: 3, step: 'c3.coven', steps: STEPS }), null, 'cards are missing there: the lights go where she asks');
});
