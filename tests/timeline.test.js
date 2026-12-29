import { test } from "node:test";
import assert from "node:assert/strict";
import { timeline } from "../site/timeline.js";

test("delayed receipt cannot fund an earlier refundable deposit", () => {
  const r = timeline(500, [[700,700]], [0], 300, 1);
  assert.deepEqual(r.firstShortfall, {day:0,amount:20000});
  assert.equal(r.maximumTopUp,20000);
  assert.equal(r.closing,10000);
});

test("same-day incoming funds are conservatively applied after all payments", () => {
  const r = timeline(100, [[70,0],[60,60]], [1,1], 50, 1);
  assert.deepEqual(r.days, [{day:1,due:13000,received:5000,beforeIncome:-3000,closing:2000}]);
  assert.equal(r.maximumTopUp,3000);
});

test("sort dates and track the biggest negative balance even after first gap", () => {
  const r = timeline(100, [[100,0],[200,0],[50,0]], [3,2,1], 50, 0);
  assert.deepEqual(r.firstShortfall, {day:2,amount:10000});
  assert.equal(r.maximumTopUp,20000);
  assert.deepEqual(r.days.map(x=>x.day), [0,1,2,3]);
});

test("no gap if expected receipt precedes commitments; exact decimal cents", () => {
  const r = timeline("0.10", [["0.30","0.00"]], [1], "0.20", 0);
  assert.equal(r.firstShortfall,null);
  assert.equal(r.maximumTopUp,0);
  assert.equal(r.closing,0);
});

test("reject incomplete, negative, too-far and malformed day or funds", () => {
  for (const days of [[], [366], [-1], [1.5], ["1e2"], [""]])
    assert.throws(()=>timeline(100, [[200,0]], days, 100, 1));
  assert.throws(()=>timeline(100, [[200,201]], [1], 100, 1));
  assert.throws(()=>timeline(100, [[200,0]], [1], "10.001", 1));
  assert.throws(()=>timeline(100, [[200,0]], [1], -1, 1));
});
