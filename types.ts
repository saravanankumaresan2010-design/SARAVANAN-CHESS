export type PlayerColor = 'w' | 'b';
export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';

export interface Piece {
  type: PieceType;
  color: PlayerColor;
  hasMoved?: boolean;
}

export type Square = Piece | null;
export type BoardState = Square[][];

export type Position = [number, number]; // [row, col]
