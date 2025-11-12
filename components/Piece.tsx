import React from 'react';
import { PieceType, PlayerColor } from '../types';

interface PieceProps {
    type: PieceType;
    color: PlayerColor;
}

const getStyleProps = (color: PlayerColor) => {
    const commonProps = {
        className: `w-full h-full drop-shadow-[0_1.5px_1.5px_rgba(0,0,0,0.6)]`,
        strokeWidth: 1.5,
        strokeLinecap: "round" as const,
        strokeLinejoin: "round" as const,
    };
    if (color === 'w') {
        return {
            ...commonProps,
            fill: 'white',
            stroke: 'black',
        };
    } else { // 'b'
        return {
            ...commonProps,
            fill: '#333',
            stroke: 'black',
        };
    }
};

const King: React.FC<{ color: PlayerColor }> = ({ color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...getStyleProps(color)}>
        <g fillRule="evenodd">
            <path d="M22.5 11.63V6M20 8.81h5" fill="none" stroke={color === 'w' ? 'black' : 'white'} strokeLinejoin="miter"/>
            <path d="M22.5 25c-5.523 0-10-4.477-10-10 0-5.523 4.477-10 10-10s10 4.477 10 10c0 5.523-4.477 10-10 10z" transform="matrix(.83333 0 0 .83333 3.75 6.25)"/>
            <path d="M12.5 38.75h20" fill="none"/>
            <path d="M15 38.75s.5-4 7.5-4 7.5 4 7.5 4" fill="none"/>
            <path d="M22.5 34.75v-9.5" fill="none"/>
        </g>
    </svg>
);

const Queen: React.FC<{ color: PlayerColor }> = ({ color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...getStyleProps(color)}>
        <g fillRule="evenodd">
            <path d="M12 15s1.5-3 10.5-3 10.5 3 10.5 3" fill="none"/>
            <path d="M12 15c0 4.5 2.5 7.5 10.5 7.5s10.5-3 10.5-7.5"/>
            <path d="M12.5 38.75h20" fill="none"/>
            <path d="M15 38.75s.5-4 7.5-4 7.5 4 7.5 4" fill="none"/>
            <path d="M22.5 34.75v-12.5" fill="none"/>
            <circle cx="12" cy="12.5" r="2.5"/>
            <circle cx="22.5" cy="10" r="2.5"/>
            <circle cx="33" cy="12.5" r="2.5"/>
        </g>
    </svg>
);

const Rook: React.FC<{ color: PlayerColor }> = ({ color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...getStyleProps(color)}>
        <g fillRule="evenodd">
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/>
            <path d="M34 14l-3 3H14l-3-3"/>
            <path d="M31 17v12.5H14V17h17z"/>
            <path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/>
            <path d="M14 17h17" fill="none"/>
        </g>
    </svg>
);

const Bishop: React.FC<{ color: PlayerColor }> = ({ color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...getStyleProps(color)}>
        <g fillRule="evenodd">
            <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM12 32l1.5-2.5h18l1.5 2.5H12zM15 29.5l-1.5-2s2.5-2.5 7.5-6.5c5 4 9 4.5 9 4.5l-1.5 2L15 29.5z"/>
            <path d="M22.5 15c1.5 1.5 2.5 3 2.5 5s-1 3.5-2.5 5c-1.5-1.5-2.5-3-2.5-5s1-3.5 2.5-5z"/>
        </g>
    </svg>
);

const Knight: React.FC<{ color: PlayerColor }> = ({ color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...getStyleProps(color)}>
        <g fillRule="evenodd">
            <path d="M22 10c10.5 1 11.5 8 11.5 12.5C33.5 27 29 30 22 30c-7 0-10.5-3-10.5-7.5C11.5 18 12.5 11 22 10z"/>
            <path d="M22.5 22.5C22.5 22.5 22 24 20 24.5c-2 .5-2-1.5-2-1.5s0-2 2-2.5c2-.5 2.5 1.5 2.5 1.5z" fill="none" stroke={color === 'w' ? 'black' : 'white'}/>
            <path d="M11.5 30c0 2 1.5 3.5 3.5 3.5s3.5-1.5 3.5-3.5c0-2-1.5-3.5-3.5-3.5s-3.5 1.5-3.5 3.5z"/>
            <path d="M30 36H15v3h15v-3z"/>
            <path d="M22 10s-1.5-4-5-4-6.5 7-6.5 7" fill="none"/>
        </g>
    </svg>
);

const Pawn: React.FC<{ color: PlayerColor }> = ({ color }) => (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 45 45" {...getStyleProps(color)}>
        <g>
           <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38-1.96.84-3.28 2.9-3.28 5.12h13c0-2.22-1.32-4.28-3.28-5.12.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z"/>
           <path d="M12 39h21v-3H12v3zM15 36v-4h15v4H15zM18 32h9v-3h-9v3z" fillRule="evenodd"/>
        </g>
    </svg>
);


const pieceMap: Record<PieceType, React.FC<{ color: PlayerColor }>> = {
    king: King,
    queen: Queen,
    rook: Rook,
    bishop: Bishop,
    knight: Knight,
    pawn: Pawn,
};

const PieceComponent: React.FC<PieceProps> = ({ type, color }) => {
    const Piece = pieceMap[type];
    return <Piece color={color} />;
};

export default PieceComponent;
