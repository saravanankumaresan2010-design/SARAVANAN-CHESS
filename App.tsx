import React, { useState, useCallback } from 'react';
import { GoogleGenAI } from "@google/genai";
import Board from './components/Board';
import PieceComponent from './components/Piece';
import { getInitialBoard, isKingInCheck, isCheckmate, isStalemate, getValidMoves, boardToFEN } from './services/chessLogic';
import { BoardState, PlayerColor, Position, PieceType } from './types';

const parseUciMove = (uci: string): { from: Position, to: Position } | null => {
    if (!uci || uci.length < 4) return null;
    const fromCol = uci.charCodeAt(0) - 'a'.charCodeAt(0);
    const fromRow = 8 - parseInt(uci.charAt(1), 10);
    const toCol = uci.charCodeAt(2) - 'a'.charCodeAt(0);
    const toRow = 8 - parseInt(uci.charAt(3), 10);

    if (fromCol < 0 || fromCol > 7 || fromRow < 0 || fromRow > 7 || toCol < 0 || toCol > 7 || toRow < 0 || toRow > 7) {
        return null;
    }

    return { from: [fromRow, fromCol], to: [toRow, toCol] };
}

const App: React.FC = () => {
    const [board, setBoard] = useState<BoardState>(getInitialBoard());
    const [boardHistory, setBoardHistory] = useState<BoardState[]>([getInitialBoard()]);
    const [currentPlayer, setCurrentPlayer] = useState<PlayerColor>('w');
    const [selectedPiece, setSelectedPiece] = useState<Position | null>(null);
    const [possibleMoves, setPossibleMoves] = useState<Position[]>([]);
    const [status, setStatus] = useState<string>('White to move');
    const [gameOver, setGameOver] = useState<boolean>(false);
    const [moveHistory, setMoveHistory] = useState<string[]>([]);
    const [promotionChoice, setPromotionChoice] = useState<{ from: Position, to: Position } | null>(null);
    const [analysis, setAnalysis] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
    const [isSuggesting, setIsSuggesting] = useState<boolean>(false);
    const [suggestedMove, setSuggestedMove] = useState<{ from: Position, to: Position } | null>(null);
    
    const updateStatus = useCallback((currentBoard: BoardState, player: PlayerColor) => {
        if (isCheckmate(currentBoard, player)) {
            setStatus(`Checkmate! ${player === 'b' ? 'White' : 'Black'} wins.`);
            setGameOver(true);
        } else if (isStalemate(currentBoard, player)) {
            setStatus('Stalemate! The game is a draw.');
            setGameOver(true);
        } else if (isKingInCheck(currentBoard, player)) {
            setStatus(`${player === 'w' ? 'White' : 'Black'} is in check. ${player === 'w' ? 'White' : 'Black'} to move.`);
        } else {
            setStatus(`${player === 'w' ? 'White' : 'Black'} to move.`);
        }
    }, []);

    const handleSquareClick = (row: number, col: number) => {
        if (gameOver || promotionChoice) return;
        setSuggestedMove(null);

        const clickedPosition: Position = [row, col];
        
        if (selectedPiece) {
            const isPossibleMove = possibleMoves.some(move => move[0] === row && move[1] === col);
            if (isPossibleMove) {
                movePiece(selectedPiece, clickedPosition);
            } else {
                setSelectedPiece(null);
                setPossibleMoves([]);
                const piece = board[row][col];
                if (piece && piece.color === currentPlayer) {
                    selectPiece(clickedPosition);
                }
            }
        } else {
            const piece = board[row][col];
            if (piece && piece.color === currentPlayer) {
                selectPiece(clickedPosition);
            }
        }
    };

    const selectPiece = (position: Position) => {
        const piece = board[position[0]][position[1]];
        if (!piece || piece.color !== currentPlayer) return;
        
        setSelectedPiece(position);
        const moves = getValidMoves(board, position);
        setPossibleMoves(moves);
    };
    
    const toAlgebraic = (pos: Position): string => `${'abcdefgh'[pos[1]]}${8 - pos[0]}`;

    const commitMove = (newBoard: BoardState, moveNotation: string) => {
        setBoard(newBoard);
        setBoardHistory(prev => [...prev, newBoard]);
        setMoveHistory(prev => [...prev, moveNotation]);
        
        setSelectedPiece(null);
        setPossibleMoves([]);
        const nextPlayer = currentPlayer === 'w' ? 'b' : 'w';
        setCurrentPlayer(nextPlayer);
        updateStatus(newBoard, nextPlayer);
    };
    
    const movePiece = (from: Position, to: Position) => {
        setSuggestedMove(null);
        const newBoard = board.map(r => [...r]);
        const piece = newBoard[from[0]][from[1]];
        if (!piece) return;

        if (piece.type === 'pawn' && (to[0] === 0 || to[0] === 7)) {
            setPromotionChoice({ from, to });
            return;
        }

        let moveNotation;
        const capturedPiece = board[to[0]][to[1]];

        if (piece.type === 'king' && Math.abs(from[1] - to[1]) === 2) {
            const isKingside = to[1] > from[1];
            moveNotation = isKingside ? 'O-O' : 'O-O-O';
            const rookFromCol = isKingside ? 7 : 0;
            const rookToCol = isKingside ? 5 : 3;
            const rook = newBoard[from[0]][rookFromCol];
            newBoard[from[0]][rookToCol] = { ...rook!, hasMoved: true };
            newBoard[from[0]][rookFromCol] = null;
        } else {
            const pieceChar = piece.type === 'pawn' ? '' : piece.type.charAt(0).toUpperCase();
            const captureChar = capturedPiece ? 'x' : '-';
            moveNotation = `${pieceChar}${toAlgebraic(from)}${captureChar}${toAlgebraic(to)}`;
        }
        
        const movedPiece = { ...piece, hasMoved: true };
        newBoard[to[0]][to[1]] = movedPiece;
        newBoard[from[0]][from[1]] = null;
        
        commitMove(newBoard, moveNotation);
    };
    
    const handlePromotion = (pieceType: PieceType) => {
        if (!promotionChoice) return;
        const { from, to } = promotionChoice;
        
        const newBoard = board.map(r => [...r]);
        const originalPawn = newBoard[from[0]][from[1]];
        if (!originalPawn) return;

        newBoard[to[0]][to[1]] = { type: pieceType, color: originalPawn.color, hasMoved: true };
        newBoard[from[0]][from[1]] = null;

        const moveNotation = `${toAlgebraic(to)}=${pieceType.charAt(0).toUpperCase()}`;
        
        setPromotionChoice(null);
        commitMove(newBoard, moveNotation);
    };

    const handleReset = () => {
        const initialBoard = getInitialBoard();
        setBoard(initialBoard);
        setBoardHistory([initialBoard]);
        setCurrentPlayer('w');
        setSelectedPiece(null);
        setPossibleMoves([]);
        setStatus('White to move');
        setGameOver(false);
        setMoveHistory([]);
        setPromotionChoice(null);
        setAnalysis(null);
        setIsAnalyzing(false);
        setSuggestedMove(null);
    };

    const handleResign = () => {
        if (gameOver) return;
        setGameOver(true);
        const winner = currentPlayer === 'w' ? 'Black' : 'White';
        const resigner = currentPlayer === 'w' ? 'White' : 'Black';
        setStatus(`${resigner} resigns. ${winner} wins!`);
    };

    const handleUndo = () => {
        if (boardHistory.length <= 1 || gameOver) return;
        setSuggestedMove(null);

        const newBoardHistory = [...boardHistory];
        newBoardHistory.pop();
        const lastBoard = newBoardHistory[newBoardHistory.length - 1];
        
        const newMoveHistory = [...moveHistory];
        newMoveHistory.pop();

        const previousPlayer = currentPlayer === 'w' ? 'b' : 'w';

        setBoardHistory(newBoardHistory);
        setBoard(lastBoard);
        setMoveHistory(newMoveHistory);
        setCurrentPlayer(previousPlayer);
        updateStatus(lastBoard, previousPlayer);
        setSelectedPiece(null);
        setPossibleMoves([]);
    };
    
    const handleGetAnalysis = async () => {
        if (!moveHistory.length) return;
        setIsAnalyzing(true);
        setAnalysis(null);

        const gameMoves = moveHistory.reduce((acc, move, i) => {
            if (i % 2 === 0) {
                return `${acc}${Math.floor(i / 2) + 1}. ${move} `;
            }
            return `${acc}${move} `;
        }, '').trim();

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: `You are a world-class chess grandmaster providing a master-level analysis of the following game. The move notation is a custom algebraic format (e.g., Pe2-e4, Ng1-f3, Bf1xc4). Analyze the game in depth, covering all phases: opening, middlegame, and endgame.
- For the opening, discuss the chosen line, its theoretical soundness, and any early deviations from standard theory.
- For the middlegame, evaluate the strategic plans for both White and Black. Identify the critical moments, key tactical shots (missed or played), and turning points.
- For the endgame, assess the technique and accuracy of both players.
- For any significant blunders or mistakes, provide alternative variations and explain why they would have been better.
- Conclude with an overall summary of the game and targeted advice for both players to reach a higher level of play.
Format your response using markdown for clarity, with headings for each section (Opening, Middlegame, Endgame, Key Moments, Conclusion) and bold text for moves and emphasis.\n\nGame Moves: ${gameMoves}`
            });
            setAnalysis(response.text);
        } catch (error) {
            console.error("Error fetching analysis:", error);
            setAnalysis("Sorry, I couldn't analyze the game at this time. Please check your API key and connection.");
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleSuggestMove = async () => {
        if (gameOver) return;
        setIsSuggesting(true);
        setSuggestedMove(null);

        const fen = boardToFEN(board, currentPlayer, moveHistory);
        const prompt = `You are a chess grandmaster. Given the following chess position in FEN notation, what is the best move for the current player? Provide only the single best move in UCI notation (e.g., e2e4, g1f3, e7e8q for promotion). Do not include any explanation or commentary.\n\nFEN: ${fen}`;

        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-pro',
                contents: prompt,
            });
            
            const moveUci = response.text.trim();
            const parsedMove = parseUciMove(moveUci);
            
            if (parsedMove) {
                setSuggestedMove(parsedMove);
            } else {
                console.error("Failed to parse suggested move:", moveUci);
            }

        } catch (error) {
            console.error("Error fetching move suggestion:", error);
        } finally {
            setIsSuggesting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900 text-white flex flex-col items-center justify-center p-4">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 font-serif tracking-wider">SARAVANAN 2010 Chess</h1>
            
            <div className="w-full max-w-5xl flex flex-col md:flex-row gap-6">
                <div className="flex-grow flex flex-col items-center">
                    <div className="bg-gray-800 p-4 rounded-lg shadow-2xl mb-4 text-center w-full">
                        <h2 className="text-xl md:text-2xl font-semibold">{status}</h2>
                    </div>
                    <div className="w-full max-w-sm sm:max-w-md md:max-w-lg lg:max-w-xl xl:max-w-2xl aspect-square">
                         <Board 
                            board={board} 
                            onSquareClick={handleSquareClick}
                            selectedPiece={selectedPiece}
                            possibleMoves={possibleMoves}
                            suggestedMove={suggestedMove}
                        />
                    </div>
                     <div className="mt-6 flex flex-wrap justify-center gap-4">
                        <button 
                            onClick={handleReset}
                            className="px-6 py-3 bg-gray-600 hover:bg-gray-700 rounded-lg text-lg font-semibold transition-colors duration-200 shadow-lg">
                            Reset Game
                        </button>
                        {!gameOver ? (
                            <>
                                <button 
                                    onClick={handleUndo}
                                    disabled={boardHistory.length <= 1}
                                    className="px-6 py-3 bg-yellow-600 hover:bg-yellow-700 rounded-lg text-lg font-semibold transition-colors duration-200 shadow-lg disabled:bg-gray-500 disabled:cursor-not-allowed">
                                    Undo
                                </button>
                                <button
                                    onClick={handleSuggestMove}
                                    disabled={isSuggesting}
                                    className="px-6 py-3 bg-cyan-600 hover:bg-cyan-700 rounded-lg text-lg font-semibold transition-colors duration-200 shadow-lg disabled:bg-cyan-400 disabled:cursor-not-allowed">
                                    {isSuggesting ? 'Thinking...' : 'Suggest Move'}
                                </button>
                                <button 
                                    onClick={handleResign}
                                    className="px-6 py-3 bg-red-600 hover:bg-red-700 rounded-lg text-lg font-semibold transition-colors duration-200 shadow-lg">
                                    Resign
                                </button>
                            </>
                        ) : (
                             <button 
                                onClick={handleGetAnalysis}
                                disabled={isAnalyzing}
                                className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-lg text-lg font-semibold transition-colors duration-200 shadow-lg disabled:bg-indigo-400">
                                {isAnalyzing ? 'Analyzing...' : 'Get Game Analysis'}
                            </button>
                        )}
                    </div>
                </div>
                
                <div className="w-full md:w-80 bg-gray-800 p-4 rounded-lg shadow-lg self-start">
                    <h3 className="text-xl font-bold mb-2 text-center border-b-2 border-gray-600 pb-2">Move History</h3>
                    <ol className="space-y-1 h-80 overflow-y-auto text-base font-mono pr-2 mb-4">
                        {moveHistory.reduce((acc, move, i) => {
                            if (i % 2 === 0) acc.push([move]);
                            else acc[acc.length - 1].push(move);
                            return acc;
                        }, [] as string[][]).map((turn, i) => (
                            <li key={i} className="grid grid-cols-[auto_1fr_1fr] gap-x-4 items-baseline rounded p-1 hover:bg-gray-700">
                                <span className="text-gray-500">{i + 1}.</span>
                                <span className="truncate">{turn[0]}</span>
                                <span className="truncate">{turn[1] || ''}</span>
                            </li>
                        ))}
                    </ol>
                    
                    {gameOver && (
                        <div className="border-t-2 border-gray-600 pt-2">
                            <h3 className="text-xl font-bold mb-2 text-center">Game Analysis</h3>
                            <div className="h-64 overflow-y-auto bg-gray-900 p-2 rounded text-gray-300">
                               {isAnalyzing && <p className="text-center animate-pulse">Analyzing your game...</p>}
                               {analysis ? (
                                    <div className="text-sm whitespace-pre-wrap font-sans" dangerouslySetInnerHTML={{ __html: analysis.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/\n/g, '<br />') }} />
                               ) : (
                                   !isAnalyzing && <p className="text-gray-500 text-center">Click "Get Game Analysis" for feedback on your match.</p>
                               )}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {promotionChoice && (
                <div className="absolute inset-0 bg-black bg-opacity-70 flex items-center justify-center z-50">
                    <div className="bg-gray-800 p-6 rounded-lg shadow-xl border border-gray-600">
                        <h3 className="text-2xl font-bold mb-4 text-center">Promote Pawn</h3>
                        <div className="flex gap-4">
                            {(['queen', 'rook', 'bishop', 'knight'] as PieceType[]).map(pt => (
                                <button key={pt} onClick={() => handlePromotion(pt)} className="w-20 h-20 p-2 bg-gray-700 rounded hover:bg-indigo-600 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-400">
                                    <PieceComponent type={pt} color={currentPlayer} />
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default App;