import React from 'react';
import PieceComponent from './Piece';
import { Square } from '../types';

interface SquareProps {
    piece: Square;
    isLight: boolean;
    onClick: () => void;
    isSelected: boolean;
    isPossibleMove: boolean;
    suggestionType: 'from' | 'to' | null;
}

const SquareComponent: React.FC<SquareProps> = ({ piece, isLight, onClick, isSelected, isPossibleMove, suggestionType }) => {
    const bgColor = isLight ? 'bg-amber-200' : 'bg-amber-700';
    const selectedClasses = isSelected ? 'ring-4 ring-blue-500 z-10' : '';

    return (
        <div 
            className={`w-full h-full flex items-center justify-center relative ${bgColor} ${selectedClasses} cursor-pointer`}
            onClick={onClick}
        >
            {piece && <PieceComponent type={piece.type} color={piece.color} />}
            {isPossibleMove && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    {piece ? (
                        // Ring for capture moves
                        <div className="w-[85%] h-[85%] border-4 border-green-600 rounded-full opacity-80" />
                    ) : (
                        // Dot for non-capture moves
                        <div className="w-1/3 h-1/3 bg-green-600 opacity-70 rounded-full" />
                    )}
                </div>
            )}
            {suggestionType && (
                 <div className={`absolute inset-0 pointer-events-none ring-4 ${suggestionType === 'from' ? 'ring-cyan-400' : 'ring-cyan-600'} animate-pulse`} />
            )}
        </div>
    );
};

export default SquareComponent;