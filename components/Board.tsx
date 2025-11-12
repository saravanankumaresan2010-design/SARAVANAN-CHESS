import React from 'react';
import SquareComponent from './Square';
import { BoardState, Position } from '../types';

interface BoardProps {
    board: BoardState;
    onSquareClick: (row: number, col: number) => void;
    selectedPiece: Position | null;
    possibleMoves: Position[];
    suggestedMove: { from: Position, to: Position } | null;
}

const Board: React.FC<BoardProps> = ({ board, onSquareClick, selectedPiece, possibleMoves, suggestedMove }) => {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    
    return (
        <div className="w-full h-full grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] text-gray-400 font-sans font-semibold text-sm">
            <div className="grid grid-rows-8 pr-2 py-1 select-none">
                {ranks.map(rank => <div key={rank} className="flex items-center justify-center">{rank}</div>)}
            </div>
            <div className="grid grid-cols-8 grid-rows-8 w-full h-full border-2 border-gray-700 shadow-lg">
                {board.map((row, rowIndex) => 
                    row.map((square, colIndex) => {
                        const isSelected = selectedPiece ? selectedPiece[0] === rowIndex && selectedPiece[1] === colIndex : false;
                        const isPossibleMove = possibleMoves.some(move => move[0] === rowIndex && move[1] === colIndex);
                        
                        let suggestionType: 'from' | 'to' | null = null;
                        if (suggestedMove) {
                            if (suggestedMove.from[0] === rowIndex && suggestedMove.from[1] === colIndex) {
                                suggestionType = 'from';
                            } else if (suggestedMove.to[0] === rowIndex && suggestedMove.to[1] === colIndex) {
                                suggestionType = 'to';
                            }
                        }

                        return (
                            <SquareComponent
                                key={`${rowIndex}-${colIndex}`}
                                piece={square}
                                isLight={(rowIndex + colIndex) % 2 !== 0}
                                onClick={() => onSquareClick(rowIndex, colIndex)}
                                isSelected={isSelected}
                                isPossibleMove={isPossibleMove}
                                suggestionType={suggestionType}
                            />
                        );
                    })
                )}
            </div>
            <div /> {/* Spacer for the bottom-left corner */}
            <div className="grid grid-cols-8 pt-2 px-1 select-none">
                {files.map(file => <div key={file} className="flex items-center justify-center">{file}</div>)}
            </div>
        </div>
    );
};

export default Board;