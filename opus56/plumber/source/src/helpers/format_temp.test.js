import assert from 'node:assert/strict';
import format_temp from './format_temp.js';
import { test } from 'node:test';

test('a temperature is not rounded up to what it has not reached', function () {
    assert.equal(format_temp(19.97), '19.9°');
    assert.equal(format_temp(20), '20.0°');
    assert.equal(format_temp(20.1), '20.1°');
    assert.equal(format_temp(-0.5), '-0.5°');
});
