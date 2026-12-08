import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { createInitialArena, playArenaMove } from '../utils/arenaGame';

interface ArenaPlaygroundProps {
  isDark: boolean;
}

export function ArenaPlayground({ isDark }: ArenaPlaygroundProps) {
  const [arena, setArena] = useState(createInitialArena);

  const statusText =
    arena.winner === 'X'
      ? 'You won this round (X).'
      : arena.winner === 'O'
        ? 'Profile Bot won this round (O).'
        : arena.winner === 'draw'
          ? 'Round ended in a draw.'
          : 'Click any tile to test-play X vs Profile Bot (on GitHub, each tile triggers arena.yml via Issues).';

  return (
    <div
      className={`rounded-xl border p-5 transition-colors ${
        isDark
          ? 'border-[#223044] bg-[#101723] text-[#E6EDF3]'
          : 'border-[#CBD5E1] bg-[#F8FAFC] text-[#0F172A]'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className={`text-xs font-mono uppercase tracking-wider ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>
            Interactive Preview Simulator
          </div>
          <h3 className="text-sm font-semibold mt-0.5">Test-Play the README Community Arena</h3>
        </div>

        <button
          type="button"
          onClick={() => setArena(createInitialArena())}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
            isDark
              ? 'border-[#30363D] bg-[#0D1117] hover:bg-[#21262D] text-[#E6EDF3]'
              : 'border-[#CBD5E1] bg-white hover:bg-[#F1F5F9] text-[#0F172A]'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          Reset Board
        </button>
      </div>

      <div className="flex flex-col sm:flex-row items-center gap-5">
        <div
          role="grid"
          aria-label="Tic-Tac-Toe Arena Board"
          className="grid grid-cols-3 gap-2 shrink-0"
        >
          {arena.board.map((cell, index) => {
            const isWinCell = arena.winningLine?.includes(index) ?? false;
            return (
              <button
                key={index}
                type="button"
                aria-label={`Arena cell ${index + 1}${cell ? `, occupied by ${cell}` : ', empty'}`}
                disabled={cell !== null || arena.winner !== null}
                onClick={() => setArena((current) => playArenaMove(current, index))}
                className={`w-14 h-14 rounded-lg border font-mono text-lg font-bold flex items-center justify-center transition-colors cursor-pointer disabled:cursor-default ${
                  isWinCell
                    ? 'border-sky-400 bg-sky-500/20 text-sky-300'
                    : isDark
                      ? 'border-[#2A374C] bg-[#0B111B] hover:border-sky-400/70 text-[#E6EDF3]'
                      : 'border-[#CBD5E1] bg-white hover:border-sky-500 text-[#0F172A]'
                }`}
              >
                {cell === 'X' ? (
                  <span className={isDark ? 'text-sky-400' : 'text-sky-600'}>X</span>
                ) : cell === 'O' ? (
                  <span className={isDark ? 'text-amber-400' : 'text-amber-600'}>O</span>
                ) : (
                  <span className="sr-only">Empty</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="space-y-1.5 text-center sm:text-left">
          <p className={`text-sm font-medium ${isDark ? 'text-[#E6EDF3]' : 'text-[#0F172A]'}`}>{statusText}</p>
          <p className={`text-xs font-mono tabular-nums ${isDark ? 'text-[#8B949E]' : 'text-[#64748B]'}`}>
            Moves played: {arena.moves} · Live workflow: .github/workflows/arena.yml
          </p>
        </div>
      </div>
    </div>
  );
}
