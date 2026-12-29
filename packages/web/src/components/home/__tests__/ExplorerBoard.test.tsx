import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { Chess } from 'chess.js';
import { ExplorerBoard } from '../ExplorerBoard';

const START = new Chess().fen();
const arrows = [
  { san: 'e4', from: 'e2', to: 'e4', share: 0.62, tag: '62%' },
  { san: 'd4', from: 'd2', to: 'd4', share: 0.25, tag: '25%' },
];
const onMove = vi.fn();

function show(props: Partial<React.ComponentProps<typeof ExplorerBoard>> = {}) {
  const fen = props.fen ?? START;
  const legal = (from: string) =>
    new Chess(fen).moves({ square: from as never, verbose: true }).map((m) => m.to);
  render(
    <ExplorerBoard
      fen={fen}
      side="white"
      arrows={arrows}
      legal={legal}
      onMove={onMove}
      {...props}
    />
  );
  const board = screen.getByTestId('explorer-board');
  // 800 px across, so a square is 100.
  board.getBoundingClientRect = () => ({ left: 0, top: 0, width: 800, height: 800 }) as DOMRect;
  return board;
}

const point = (square: string, side = 'white') => {
  const file = 'abcdefgh'.indexOf(square[0]);
  const rank = Number(square[1]) - 1;
  const [x, y] = side === 'white' ? [file, 7 - rank] : [7 - file, rank];
  return { clientX: x * 100 + 50, clientY: y * 100 + 50, button: 0, pointerId: 1 };
};
const tap = (board: HTMLElement, square: string, side?: string) => {
  fireEvent.pointerDown(board, point(square, side));
  fireEvent.pointerUp(board, point(square, side));
};

beforeEach(() => onMove.mockReset());

describe('playing a move', () => {
  it('by tapping the piece, then the square', () => {
    const board = show();
    tap(board, 'g1');
    tap(board, 'f3');
    expect(onMove).toHaveBeenCalledExactlyOnceWith('g1', 'f3');
  });

  it('once, though a finger’s click then lands on the arrow’s tag', () => {
    const board = show();
    tap(board, 'd2');
    tap(board, 'd4');
    // Back in place now the piece is down, and under the finger.
    fireEvent.click(screen.getByRole('button', { name: 'Play d4, 25% of games' }), { detail: 1 });
    expect(onMove).toHaveBeenCalledExactlyOnceWith('d2', 'd4');
  });

  it('by dragging, and not when it is dropped somewhere illegal', () => {
    const board = show();
    fireEvent.pointerDown(board, point('g1'));
    fireEvent.pointerMove(board, point('g4'));
    fireEvent.pointerUp(board, point('g4'));
    expect(onMove).not.toHaveBeenCalled();
    fireEvent.pointerDown(board, point('g1'));
    fireEvent.pointerMove(board, point('h3'));
    fireEvent.pointerUp(board, point('h3'));
    expect(onMove).toHaveBeenCalledExactlyOnceWith('g1', 'h3');
  });

  it('by the tag on an arrow, or the square it points at', () => {
    const board = show();
    fireEvent.click(screen.getByRole('button', { name: 'Play e4, 62% of games' }));
    expect(onMove).toHaveBeenLastCalledWith('e2', 'e4');
    tap(board, 'd4');
    expect(onMove).toHaveBeenLastCalledWith('d2', 'd4');
  });

  it("from Black's side of the board", () => {
    const board = show({
      fen: new Chess(START.replace(' w ', ' b ')).fen(),
      side: 'black',
      arrows: [],
    });
    tap(board, 'e7', 'black');
    tap(board, 'e5', 'black');
    expect(onMove).toHaveBeenCalledExactlyOnceWith('e7', 'e5');
  });

  it('with the keyboard, reading each square out', () => {
    const board = show();
    // The first arrow key lands on e2, whichever it is.
    fireEvent.keyDown(board, { key: 'ArrowUp' });
    expect(screen.getByRole('status')).toHaveTextContent('e2, white pawn');
    fireEvent.keyDown(board, { key: 'Enter' });
    expect(screen.getByRole('status')).toHaveTextContent('picked up');
    fireEvent.keyDown(board, { key: 'ArrowUp' });
    expect(screen.getByRole('status')).toHaveTextContent('e3, empty, can move here');
    fireEvent.keyDown(board, { key: 'Enter' });
    expect(onMove).toHaveBeenCalledExactlyOnceWith('e2', 'e3');
  });

  it('leaves the arrow keys to the page after a click', () => {
    const board = show();
    tap(board, 'e5');
    fireEvent.keyDown(board, { key: 'ArrowLeft' });
    expect(screen.getByRole('status')).toBeEmptyDOMElement();
  });
});

it('draws a plan in place of the arrows', () => {
  show({
    plan: {
      text: 'd4',
      kind: 'move',
      status: 'now',
      arrows: [{ from: 'd2', to: 'd4', later: false }],
      before: [],
      highlight: [],
      rings: ['f7'],
      description: 'Pawn from d2 to d4',
    } as never,
  });
  expect(screen.queryByRole('button', { name: /Play e4/ })).toBeNull();
  expect(document.querySelectorAll('svg circle[r="0.44"]')).toHaveLength(1);
});
