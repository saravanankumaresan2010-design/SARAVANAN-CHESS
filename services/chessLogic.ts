import { BoardState, Piece, PlayerColor, Position } from '../types';

export const getInitialBoard = (): BoardState => {
    const board: BoardState = Array(8).fill(null).map(() => Array(8).fill(null));

    const place = (pos: Position, piece: Piece) => {
        board[pos[0]][pos[1]] = piece;
    };

    // Pawns
    for (let i = 0; i < 8; i++) {
        place([1, i], { type: 'pawn', color: 'b' });
        place([6, i], { type: 'pawn', color: 'w' });
    }

    // Rooks
    place([0, 0], { type: 'rook', color: 'b', hasMoved: false });
    place([0, 7], { type: 'rook', color: 'b', hasMoved: false });
    place([7, 0], { type: 'rook', color: 'w', hasMoved: false });
    place([7, 7], { type: 'rook', color: 'w', hasMoved: false });

    // Knights
    place([0, 1], { type: 'knight', color: 'b' });
    place([0, 6], { type: 'knight', color: 'b' });
    place([7, 1], { type: 'knight', color: 'w' });
    place([7, 6], { type: 'knight', color: 'w' });

    // Bishops
    place([0, 2], { type: 'bishop', color: 'b' });
    place([0, 5], { type: 'bishop', color: 'b' });
    place([7, 2], { type: 'bishop', color: 'w' });
    place([7, 5], { type: 'bishop', color: 'w' });

    // Queens
    place([0, 3], { type: 'queen', color: 'b' });
    place([7, 3], { type: 'queen', color: 'w' });

    // Kings
    place([0, 4], { type: 'king', color: 'b', hasMoved: false });
    place([7, 4], { type: 'king', color: 'w', hasMoved: false });

    return board;
};

const isInBounds = (row: number, col: number) => row >= 0 && row < 8 && col >= 0 && col < 8;

const isSquareAttacked = (board: BoardState, pos: Position, attackerColor: PlayerColor): boolean => {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece?.color === attackerColor) {
                const moves = getPieceMoves(board, [r, c], true);
                if (moves.some(move => move[0] === pos[0] && move[1] === pos[1])) {
                    return true;
                }
            }
        }
    }
    return false;
};

const getPieceMoves = (board: BoardState, pos: Position, ignoreCastling = false): Position[] => {
    const [row, col] = pos;
    const piece = board[row][col];
    if (!piece) return [];

    const moves: Position[] = [];
    const { type, color } = piece;
    const opponentColor = color === 'w' ? 'b' : 'w';

    const addMove = (r: number, c: number, canCapture: boolean, mustCapture: boolean) => {
        if (!isInBounds(r, c)) return false;
        const target = board[r][c];
        if (target) {
            if (target.color === opponentColor && canCapture) moves.push([r, c]);
            return false; // Blocked
        }
        if (!mustCapture) moves.push([r, c]);
        return true; // Not blocked
    };

    switch (type) {
        case 'pawn':
            const dir = color === 'w' ? -1 : 1;
            const startRow = color === 'w' ? 6 : 1;
            // Forward
            if (isInBounds(row + dir, col) && !board[row + dir][col]) {
                addMove(row + dir, col, false, false);
                // Double move
                if (row === startRow && !board[row + 2 * dir][col]) {
                    addMove(row + 2 * dir, col, false, false);
                }
            }
            // Capture
            [col - 1, col + 1].forEach(c => {
                 if (isInBounds(row + dir, c)) {
                    if(board[row + dir][c]?.color === opponentColor) {
                        addMove(row + dir, c, true, true);
                    }
                    // For isSquareAttacked check, we need to know diagonal attacks even on empty squares
                    if(ignoreCastling) {
                        moves.push([row + dir, c]);
                    }
                }
            });
            break;

        case 'rook':
        case 'bishop':
        case 'queen':
            const directions: Position[] = type === 'rook'
                ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
                : type === 'bishop'
                ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
                : [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]];
            
            directions.forEach(([dr, dc]) => {
                let r = row + dr, c = col + dc;
                while (addMove(r, c, true, false)) {
                    r += dr; c += dc;
                }
            });
            break;

        case 'knight':
            [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]].forEach(([dr, dc]) => {
                addMove(row + dr, col + dc, true, false);
            });
            break;

        case 'king':
            [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]].forEach(([dr, dc]) => {
                addMove(row + dr, col + dc, true, false);
            });
             // Castling
            if (!ignoreCastling && !piece.hasMoved && !isKingInCheck(board, color)) {
                // Kingside
                const kingsideRook = board[row][col + 3];
                if (kingsideRook?.type === 'rook' && !kingsideRook.hasMoved) {
                    if (!board[row][col + 1] && !board[row][col + 2]) {
                        if (!isSquareAttacked(board, [row, col + 1], opponentColor) && !isSquareAttacked(board, [row, col + 2], opponentColor)) {
                            moves.push([row, col + 2]);
                        }
                    }
                }
                // Queenside
                const queensideRook = board[row][col - 4];
                if (queensideRook?.type === 'rook' && !queensideRook.hasMoved) {
                    if (!board[row][col - 1] && !board[row][col - 2] && !board[row][col - 3]) {
                        if (!isSquareAttacked(board, [row, col - 1], opponentColor) && !isSquareAttacked(board, [row, col - 2], opponentColor)) {
                            moves.push([row, col - 2]);
                        }
                    }
                }
            }
            break;
    }
    return moves;
};

export const getValidMoves = (board: BoardState, pos: Position): Position[] => {
    const piece = board[pos[0]][pos[1]];
    if (!piece) return [];
    
    const potentialMoves = getPieceMoves(board, pos);
    
    return potentialMoves.filter(move => {
        const testBoard = board.map(r => [...r]);
        testBoard[move[0]][move[1]] = testBoard[pos[0]][pos[1]];
        testBoard[pos[0]][pos[1]] = null;
        return !isKingInCheck(testBoard, piece.color);
    });
};

export const isKingInCheck = (board: BoardState, kingColor: PlayerColor): boolean => {
    let kingPos: Position | null = null;
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const piece = board[r][c];
            if (piece?.type === 'king' && piece.color === kingColor) {
                kingPos = [r, c];
                break;
            }
        }
        if (kingPos) break;
    }
    if (!kingPos) return false;

    const opponentColor = kingColor === 'w' ? 'b' : 'w';
    return isSquareAttacked(board, kingPos, opponentColor);
};

const hasAnyValidMoves = (board: BoardState, color: PlayerColor): boolean => {
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            if (board[r][c]?.color === color) {
                if (getValidMoves(board, [r, c]).length > 0) {
                    return true;
                }
            }
        }
    }
    return false;
}

export const isCheckmate = (board: BoardState, color: PlayerColor): boolean => {
    return isKingInCheck(board, color) && !hasAnyValidMoves(board, color);
};

export const isStalemate = (board: BoardState, color: PlayerColor): boolean => {
    return !isKingInCheck(board, color) && !hasAnyValidMoves(board, color);
};

const pieceToFen = (piece: Piece | null): string => {
    if (!piece) return '';
    let fenChar: string;
    switch(piece.type) {
        case 'pawn': fenChar = 'p'; break;
        case 'knight': fenChar = 'n'; break;
        case 'bishop': fenChar = 'b'; break;
        case 'rook': fenChar = 'r'; break;
        case 'queen': fenChar = 'q'; break;
        case 'king': fenChar = 'k'; break;
    }
    return piece.color === 'w' ? fenChar.toUpperCase() : fenChar;
}

export const boardToFEN = (board: BoardState, currentPlayer: PlayerColor, moveHistory: string[]): string => {
    // 1. Piece placement
    const placement = board.map(row => {
        let emptyCount = 0;
        let rowStr = '';
        row.forEach(square => {
            if (square) {
                if (emptyCount > 0) {
                    rowStr += emptyCount;
                    emptyCount = 0;
                }
                rowStr += pieceToFen(square);
            } else {
                emptyCount++;
            }
        });
        if (emptyCount > 0) {
            rowStr += emptyCount;
        }
        return rowStr;
    }).join('/');

    // 2. Active color
    const activeColor = currentPlayer;

    // 3. Castling availability
    let castling = '';
    const whiteKing = board[7][4];
    const blackKing = board[0][4];
    if (whiteKing?.type === 'king' && !whiteKing.hasMoved) {
        if (board[7][7]?.type === 'rook' && !board[7][7].hasMoved) castling += 'K';
        if (board[7][0]?.type === 'rook' && !board[7][0].hasMoved) castling += 'Q';
    }
    if (blackKing?.type === 'king' && !blackKing.hasMoved) {
        if (board[0][7]?.type === 'rook' && !board[0][7].hasMoved) castling += 'k';
        if (board[0][0]?.type === 'rook' && !board[0][0].hasMoved) castling += 'q';
    }
    if (castling === '') castling = '-';

    // 4. En passant target square (simplified)
    const enPassant = '-';

    // 5. Halfmove clock (simplified)
    const halfmove = 0;

    // 6. Fullmove number
    const fullmove = Math.floor(moveHistory.length / 2) + 1;

    return `${placement} ${activeColor} ${castling} ${enPassant} ${halfmove} ${fullmove}`;
};