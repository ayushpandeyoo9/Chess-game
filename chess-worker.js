// Chess AI Web Worker - Runs AI calculations in background thread
// This prevents UI freezing while AI is thinking

// Import chess engine code (we'll use message passing instead)
let chessBoard = null;
let chessAI = null;

// Listen for messages from main thread
self.onmessage = function(e) {
    const { type, data } = e.data;
    
    switch(type) {
        case 'CALCULATE_MOVE':
            calculateBestMove(data);
            break;
        case 'INIT_BOARD':
            initializeBoard(data);
            break;
    }
};

function initializeBoard(boardData) {
    // Reconstruct board state from serialized data
    chessBoard = reconstructBoard(boardData.board, boardData.state);
    chessAI = createAI(chessBoard, boardData.color, boardData.difficulty);
}

function calculateBestMove(data) {
    try {
        // Update board state
        chessBoard = reconstructBoard(data.board, data.state);
        chessAI = createAI(chessBoard, data.color, data.difficulty);
        
        // Calculate best move
        const startTime = Date.now();
        const bestMove = chessAI.getBestMove();
        const endTime = Date.now();
        
        // Send result back to main thread
        self.postMessage({
            type: 'MOVE_CALCULATED',
            move: bestMove,
            nodesSearched: chessAI.nodesSearched,
            timeMs: endTime - startTime
        });
    } catch (error) {
        self.postMessage({
            type: 'ERROR',
            error: error.message
        });
    }
}

// Helper functions to reconstruct board and AI
function reconstructBoard(boardArray, state) {
    // Create a minimal board object with necessary methods
    return {
        board: boardArray,
        currentTurn: state.currentTurn,
        moveHistory: state.moveHistory,
        capturedPieces: state.capturedPieces,
        enPassantTarget: state.enPassantTarget,
        
        notationToCoords: function(pos) {
            const col = pos.charCodeAt(0) - 97;
            const row = parseInt(pos[1]) - 1;
            return [row, col];
        },
        
        coordsToNotation: function(row, col) {
            return String.fromCharCode(97 + col) + (row + 1);
        },
        
        getValidMoves: function(pos) {
            // This will be passed from main thread
            return state.validMovesCache[pos] || [];
        },
        
        isInCheck: function(color) {
            return state.isInCheck[color] || false;
        },
        
        isValidPosition: function(row, col) {
            return row >= 0 && row < 8 && col >= 0 && col < 8;
        }
    };
}

function createAI(board, color, difficulty) {
    // Simplified AI for worker
    const pieceValues = { 
        'pawn': 100, 
        'knight': 320, 
        'bishop': 330, 
        'rook': 500, 
        'queen': 900, 
        'king': 20000 
    };
    
    const maxDepth = difficulty === 'easy' ? 1 : difficulty === 'medium' ? 3 : 4;
    let nodesSearched = 0;
    
    return {
        board: board,
        color: color,
        difficulty: difficulty,
        pieceValues: pieceValues,
        maxDepth: maxDepth,
        nodesSearched: 0,
        
        getBestMove: function() {
            // This would contain the full minimax implementation
            // For now, return a placeholder
            return [null, null];
        }
    };
}