export type CellValue = 'X' | 'O' | null;

export interface ArenaState {
  board: CellValue[];
  winner: 'X' | 'O' | 'draw' | null;
  winningLine: number[] | null;
  moves: number;
}

const WIN_LINES: ReadonlyArray<[number, number, number]> = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function createInitialArena(): ArenaState {
  return {
    board: Array<CellValue>(9).fill(null),
    winner: null,
    winningLine: null,
    moves: 0,
  };
}

export function evaluateBoard(board: CellValue[]): { winner: 'X' | 'O' | 'draw' | null; winningLine: number[] | null } {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], winningLine: [...line] };
    }
  }
  if (board.every((cell) => cell !== null)) {
    return { winner: 'draw', winningLine: null };
  }
  return { winner: null, winningLine: null };
}

/**
 * Picks a tactical counter-move for O (win if possible, block X win, take center, take corner, else first open).
 */
export function chooseBotMove(board: CellValue[]): number {
  const openIndices = board.map((cell, i) => (cell === null ? i : -1)).filter((i) => i !== -1);
  if (openIndices.length === 0) return -1;

  for (const idx of openIndices) {
    const copy = [...board];
    copy[idx] = 'O';
    if (evaluateBoard(copy).winner === 'O') return idx;
  }

  for (const idx of openIndices) {
    const copy = [...board];
    copy[idx] = 'X';
    if (evaluateBoard(copy).winner === 'X') return idx;
  }

  if (board[4] === null) return 4;

  const corners = [0, 2, 6, 8].filter((c) => board[c] === null);
  if (corners.length > 0) return corners[0];

  return openIndices[0];
}

export function playArenaMove(state: ArenaState, index: number): ArenaState {
  if (state.winner !== null || index < 0 || index > 8 || state.board[index] !== null) {
    return state;
  }

  const nextBoard = [...state.board];
  nextBoard[index] = 'X';
  let evalResult = evaluateBoard(nextBoard);
  let moves = state.moves + 1;

  if (evalResult.winner === null) {
    const botIndex = chooseBotMove(nextBoard);
    if (botIndex !== -1) {
      nextBoard[botIndex] = 'O';
      moves += 1;
      evalResult = evaluateBoard(nextBoard);
    }
  }

  return {
    board: nextBoard,
    winner: evalResult.winner,
    winningLine: evalResult.winningLine,
    moves,
  };
}
