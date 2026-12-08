import test from 'node:test';
import assert from 'node:assert/strict';
import { chooseBotMove, createInitialArena, evaluateBoard, playArenaMove } from './arenaGame';

test('evaluateBoard detects horizontal, vertical, diagonal wins and draws', () => {
  assert.deepEqual(evaluateBoard(['X', 'X', 'X', null, null, null, null, null, null]), {
    winner: 'X',
    winningLine: [0, 1, 2],
  });
  assert.deepEqual(evaluateBoard(['O', null, null, null, 'O', null, null, null, 'O']), {
    winner: 'O',
    winningLine: [0, 4, 8],
  });
  assert.deepEqual(evaluateBoard(['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X']), {
    winner: 'draw',
    winningLine: null,
  });
});

test('chooseBotMove wins when possible and blocks immediate X threats', () => {
  assert.equal(chooseBotMove(['O', 'O', null, 'X', 'X', null, null, null, null]), 2);
  assert.equal(chooseBotMove(['X', 'X', null, null, 'O', null, null, null, null]), 2);
  assert.equal(chooseBotMove([null, null, null, null, null, null, null, null, null]), 4);
});

test('playArenaMove records X move, triggers O response, and ignores occupied cells', () => {
  const initial = createInitialArena();
  const afterFirst = playArenaMove(initial, 0);
  assert.equal(afterFirst.board[0], 'X');
  assert.equal(afterFirst.board[4], 'O');
  assert.equal(afterFirst.moves, 2);

  const ignored = playArenaMove(afterFirst, 0);
  assert.equal(ignored, afterFirst);
});
