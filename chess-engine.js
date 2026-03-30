// Chess Engine - JavaScript Implementation
// Complete chess logic ported from Python

class ChessPiece {
    constructor(color, pieceType) {
        this.color = color; // 'white' or 'black'
        this.pieceType = pieceType; // 'pawn', 'rook', 'knight', 'bishop', 'queen', 'king'
        this.hasMoved = false;
    }

    toString() {
        const pieces = {
            'white': { 'pawn': '♙', 'rook': '♖', 'knight': '♘', 'bishop': '♗', 'queen': '♕', 'king': '♔' },
            'black': { 'pawn': '♟', 'rook': '♜', 'knight': '♞', 'bishop': '♝', 'queen': '♛', 'king': '♚' }
        };
        return pieces[this.color][this.pieceType];
    }
}

class ChessBoard {
    constructor() {
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        this.currentTurn = 'white';
        this.moveHistory = [];
        this.capturedPieces = { 'white': [], 'black': [] };
        this.enPassantTarget = null;
        this.halfmoveClock = 0;
        this.fullmoveNumber = 1;
        this.setupBoard();
    }

    setupBoard() {
        const pieceOrder = ['rook', 'knight', 'bishop', 'queen', 'king', 'bishop', 'knight', 'rook'];
        
        // Black pieces
        for (let col = 0; col < 8; col++) {
            this.board[7][col] = new ChessPiece('black', pieceOrder[col]);
            this.board[6][col] = new ChessPiece('black', 'pawn');
        }
        
        // White pieces
        for (let col = 0; col < 8; col++) {
            this.board[0][col] = new ChessPiece('white', pieceOrder[col]);
            this.board[1][col] = new ChessPiece('white', 'pawn');
        }
    }

    getPiece(pos) {
        const [row, col] = this.notationToCoords(pos);
        return this.board[row][col];
    }

    notationToCoords(pos) {
        const col = pos.charCodeAt(0) - 'a'.charCodeAt(0);
        const row = parseInt(pos[1]) - 1;
        return [row, col];
    }

    coordsToNotation(row, col) {
        return String.fromCharCode('a'.charCodeAt(0) + col) + (row + 1);
    }

    isValidPosition(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    getValidMoves(pos) {
        const [row, col] = this.notationToCoords(pos);
        const piece = this.board[row][col];
        
        if (!piece || piece.color !== this.currentTurn) {
            return [];
        }
        
        let moves = [];
        
        switch (piece.pieceType) {
            case 'pawn':
                moves = this.getPawnMoves(row, col, piece);
                break;
            case 'rook':
                moves = this.getRookMoves(row, col, piece);
                break;
            case 'knight':
                moves = this.getKnightMoves(row, col, piece);
                break;
            case 'bishop':
                moves = this.getBishopMoves(row, col, piece);
                break;
            case 'queen':
                moves = this.getQueenMoves(row, col, piece);
                break;
            case 'king':
                moves = this.getKingMoves(row, col, piece);
                break;
        }
        
        // Filter out moves that would put own king in check
        return moves.filter(move => !this.wouldBeInCheckAfterMove(pos, move));
    }

    getPawnMoves(row, col, piece) {
        const moves = [];
        const direction = piece.color === 'white' ? 1 : -1;
        const startRow = piece.color === 'white' ? 1 : 6;
        
        // Forward move
        const newRow = row + direction;
        if (this.isValidPosition(newRow, col) && !this.board[newRow][col]) {
            moves.push(this.coordsToNotation(newRow, col));
            
            // Double move from starting position
            if (row === startRow) {
                const newRow2 = row + 2 * direction;
                if (!this.board[newRow2][col]) {
                    moves.push(this.coordsToNotation(newRow2, col));
                }
            }
        }
        
        // Captures
        for (const dc of [-1, 1]) {
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (target && target.color !== piece.color) {
                    moves.push(this.coordsToNotation(newRow, newCol));
                }
                
                // En passant
                if (this.enPassantTarget) {
                    const [epRow, epCol] = this.notationToCoords(this.enPassantTarget);
                    if (newRow === epRow && newCol === epCol) {
                        moves.push(this.coordsToNotation(newRow, newCol));
                    }
                }
            }
        }
        
        return moves;
    }

    getRookMoves(row, col, piece) {
        const moves = [];
        const directions = [[0, 1], [0, -1], [1, 0], [-1, 0]];
        
        for (const [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const target = this.board[newRow][newCol];
                if (target) {
                    if (target.color !== piece.color) {
                        moves.push(this.coordsToNotation(newRow, newCol));
                    }
                    break;
                } else {
                    moves.push(this.coordsToNotation(newRow, newCol));
                }
            }
        }
        
        return moves;
    }

    getKnightMoves(row, col, piece) {
        const moves = [];
        const knightMoves = [
            [2, 1], [2, -1], [-2, 1], [-2, -1],
            [1, 2], [1, -2], [-1, 2], [-1, -2]
        ];
        
        for (const [dr, dc] of knightMoves) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== piece.color) {
                    moves.push(this.coordsToNotation(newRow, newCol));
                }
            }
        }
        
        return moves;
    }

    getBishopMoves(row, col, piece) {
        const moves = [];
        const directions = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
        
        for (const [dr, dc] of directions) {
            for (let i = 1; i < 8; i++) {
                const newRow = row + dr * i;
                const newCol = col + dc * i;
                
                if (!this.isValidPosition(newRow, newCol)) break;
                
                const target = this.board[newRow][newCol];
                if (target) {
                    if (target.color !== piece.color) {
                        moves.push(this.coordsToNotation(newRow, newCol));
                    }
                    break;
                } else {
                    moves.push(this.coordsToNotation(newRow, newCol));
                }
            }
        }
        
        return moves;
    }

    getQueenMoves(row, col, piece) {
        return [...this.getRookMoves(row, col, piece), ...this.getBishopMoves(row, col, piece)];
    }

    getKingMoves(row, col, piece) {
        const moves = [];
        const directions = [
            [0, 1], [0, -1], [1, 0], [-1, 0],
            [1, 1], [1, -1], [-1, 1], [-1, -1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            
            if (this.isValidPosition(newRow, newCol)) {
                const target = this.board[newRow][newCol];
                if (!target || target.color !== piece.color) {
                    moves.push(this.coordsToNotation(newRow, newCol));
                }
            }
        }
        
        // Castling
        if (!piece.hasMoved) {
            if (this.canCastleKingside(piece.color)) {
                moves.push(this.coordsToNotation(row, col + 2));
            }
            if (this.canCastleQueenside(piece.color)) {
                moves.push(this.coordsToNotation(row, col - 2));
            }
        }
        
        return moves;
    }

    canCastleKingside(color) {
        const row = color === 'white' ? 0 : 7;
        const king = this.board[row][4];
        const rook = this.board[row][7];
        
        if (!king || !rook || king.hasMoved || rook.hasMoved) return false;
        if (this.board[row][5] || this.board[row][6]) return false;
        if (this.isInCheck(color)) return false;
        
        for (const col of [5, 6]) {
            if (this.isSquareAttacked(row, col, color)) return false;
        }
        
        return true;
    }

    canCastleQueenside(color) {
        const row = color === 'white' ? 0 : 7;
        const king = this.board[row][4];
        const rook = this.board[row][0];
        
        if (!king || !rook || king.hasMoved || rook.hasMoved) return false;
        if (this.board[row][1] || this.board[row][2] || this.board[row][3]) return false;
        if (this.isInCheck(color)) return false;
        
        for (const col of [2, 3]) {
            if (this.isSquareAttacked(row, col, color)) return false;
        }
        
        return true;
    }

    isSquareAttacked(row, col, color) {
        const opponentColor = color === 'white' ? 'black' : 'white';
        
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board[r][c];
                if (piece && piece.color === opponentColor) {
                    const target = this.coordsToNotation(row, col);
                    let moves;
                    
                    if (piece.pieceType === 'pawn') {
                        moves = this.getPawnAttacks(r, c, piece);
                    } else if (piece.pieceType === 'king') {
                        moves = this.getKingAttacks(r, c);
                    } else {
                        moves = this.getPieceAttacks(r, c, piece);
                    }
                    
                    if (moves.includes(target)) return true;
                }
            }
        }
        
        return false;
    }

    getPawnAttacks(row, col, piece) {
        const attacks = [];
        const direction = piece.color === 'white' ? 1 : -1;
        
        for (const dc of [-1, 1]) {
            const newRow = row + direction;
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol)) {
                attacks.push(this.coordsToNotation(newRow, newCol));
            }
        }
        
        return attacks;
    }

    getKingAttacks(row, col) {
        const attacks = [];
        const directions = [
            [0, 1], [0, -1], [1, 0], [-1, 0],
            [1, 1], [1, -1], [-1, 1], [-1, -1]
        ];
        
        for (const [dr, dc] of directions) {
            const newRow = row + dr;
            const newCol = col + dc;
            if (this.isValidPosition(newRow, newCol)) {
                attacks.push(this.coordsToNotation(newRow, newCol));
            }
        }
        
        return attacks;
    }

    getPieceAttacks(row, col, piece) {
        switch (piece.pieceType) {
            case 'rook':
                return this.getRookMoves(row, col, piece);
            case 'knight':
                return this.getKnightMoves(row, col, piece);
            case 'bishop':
                return this.getBishopMoves(row, col, piece);
            case 'queen':
                return this.getQueenMoves(row, col, piece);
            default:
                return [];
        }
    }

    wouldBeInCheckAfterMove(fromPos, toPos) {
        const [fromRow, fromCol] = this.notationToCoords(fromPos);
        const [toRow, toCol] = this.notationToCoords(toPos);
        
        const piece = this.board[fromRow][fromCol];
        const captured = this.board[toRow][toCol];
        
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        
        const inCheck = this.isInCheck(piece.color);
        
        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = captured;
        
        return inCheck;
    }

    isInCheck(color) {
        let kingPos = null;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.pieceType === 'king' && piece.color === color) {
                    kingPos = [row, col];
                    break;
                }
            }
            if (kingPos) break;
        }
        
        if (!kingPos) return false;
        
        return this.isSquareAttacked(kingPos[0], kingPos[1], color);
    }

    isCheckmate(color) {
        if (!this.isInCheck(color)) return false;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const pos = this.coordsToNotation(row, col);
                    if (this.getValidMoves(pos).length > 0) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    }

    isStalemate(color) {
        if (this.isInCheck(color)) return false;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece && piece.color === color) {
                    const pos = this.coordsToNotation(row, col);
                    if (this.getValidMoves(pos).length > 0) {
                        return false;
                    }
                }
            }
        }
        
        return true;
    }

    makeMove(fromPos, toPos, promotion = 'queen') {
        const [fromRow, fromCol] = this.notationToCoords(fromPos);
        const [toRow, toCol] = this.notationToCoords(toPos);
        
        const piece = this.board[fromRow][fromCol];
        
        if (!piece || piece.color !== this.currentTurn) return false;
        
        const validMoves = this.getValidMoves(fromPos);
        if (!validMoves.includes(toPos)) return false;
        
        // Handle en passant capture
        if (piece.pieceType === 'pawn' && toPos === this.enPassantTarget) {
            const captureRow = toRow - (piece.color === 'white' ? 1 : -1);
            const capturedPiece = this.board[captureRow][toCol];
            this.capturedPieces[piece.color].push(capturedPiece);
            this.board[captureRow][toCol] = null;
        }
        
        // Handle castling
        if (piece.pieceType === 'king' && Math.abs(toCol - fromCol) === 2) {
            if (toCol > fromCol) { // Kingside
                const rook = this.board[fromRow][7];
                this.board[fromRow][5] = rook;
                this.board[fromRow][7] = null;
                rook.hasMoved = true;
            } else { // Queenside
                const rook = this.board[fromRow][0];
                this.board[fromRow][3] = rook;
                this.board[fromRow][0] = null;
                rook.hasMoved = true;
            }
        }
        
        // Capture piece
        const captured = this.board[toRow][toCol];
        if (captured) {
            this.capturedPieces[piece.color].push(captured);
        }
        
        // Move piece
        this.board[toRow][toCol] = piece;
        this.board[fromRow][fromCol] = null;
        piece.hasMoved = true;
        
        // Handle pawn promotion
        if (piece.pieceType === 'pawn') {
            if ((piece.color === 'white' && toRow === 7) || (piece.color === 'black' && toRow === 0)) {
                this.board[toRow][toCol] = new ChessPiece(piece.color, promotion);
            }
        }
        
        // Set en passant target
        if (piece.pieceType === 'pawn' && Math.abs(toRow - fromRow) === 2) {
            const epRow = Math.floor((fromRow + toRow) / 2);
            this.enPassantTarget = this.coordsToNotation(epRow, toCol);
        } else {
            this.enPassantTarget = null;
        }
        
        // Update move history
        this.moveHistory.push([fromPos, toPos, captured]);
        
        // Switch turn
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
        
        if (this.currentTurn === 'white') {
            this.fullmoveNumber++;
        }
        
        return true;
    }

    undoLastMove() {
        if (this.moveHistory.length === 0) return false;
        
        const [fromPos, toPos, captured] = this.moveHistory.pop();
        const [fromRow, fromCol] = this.notationToCoords(fromPos);
        const [toRow, toCol] = this.notationToCoords(toPos);
        
        const piece = this.board[toRow][toCol];
        this.board[fromRow][fromCol] = piece;
        this.board[toRow][toCol] = captured;
        
        if (captured) {
            const index = this.capturedPieces[piece.color].indexOf(captured);
            if (index > -1) {
                this.capturedPieces[piece.color].splice(index, 1);
            }
        }
        
        this.currentTurn = this.currentTurn === 'white' ? 'black' : 'white';
        
        return true;
    }

    getMaterialScore() {
        const pieceValues = { 'pawn': 1, 'knight': 3, 'bishop': 3, 'rook': 5, 'queen': 9, 'king': 0 };
        const scores = { 'white': 0, 'black': 0 };
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board[row][col];
                if (piece) {
                    scores[piece.color] += pieceValues[piece.pieceType];
                }
            }
        }
        
        return scores;
    }
}

class ChessAI {
    constructor(board, color, difficulty = 'medium') {
        this.board = board;
        this.color = color;
        this.difficulty = difficulty;
        this.pieceValues = { 'pawn': 100, 'knight': 320, 'bishop': 330, 'rook': 500, 'queen': 900, 'king': 20000 };
        
        // Capture value multiplier - AI will strongly prefer capturing high-value pieces
        this.captureBonus = 50;
        
        // Position tables for piece-square evaluation
        this.pawnTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [50, 50, 50, 50, 50, 50, 50, 50],
            [10, 10, 20, 30, 30, 20, 10, 10],
            [5,  5, 10, 25, 25, 10,  5,  5],
            [0,  0,  0, 20, 20,  0,  0,  0],
            [5, -5,-10,  0,  0,-10, -5,  5],
            [5, 10, 10,-20,-20, 10, 10,  5],
            [0,  0,  0,  0,  0,  0,  0,  0]
        ];
        
        this.knightTable = [
            [-50,-40,-30,-30,-30,-30,-40,-50],
            [-40,-20,  0,  0,  0,  0,-20,-40],
            [-30,  0, 10, 15, 15, 10,  0,-30],
            [-30,  5, 15, 20, 20, 15,  5,-30],
            [-30,  0, 15, 20, 20, 15,  0,-30],
            [-30,  5, 10, 15, 15, 10,  5,-30],
            [-40,-20,  0,  5,  5,  0,-20,-40],
            [-50,-40,-30,-30,-30,-30,-40,-50]
        ];
        
        this.bishopTable = [
            [-20,-10,-10,-10,-10,-10,-10,-20],
            [-10,  0,  0,  0,  0,  0,  0,-10],
            [-10,  0,  5, 10, 10,  5,  0,-10],
            [-10,  5,  5, 10, 10,  5,  5,-10],
            [-10,  0, 10, 10, 10, 10,  0,-10],
            [-10, 10, 10, 10, 10, 10, 10,-10],
            [-10,  5,  0,  0,  0,  0,  5,-10],
            [-20,-10,-10,-10,-10,-10,-10,-20]
        ];
        
        this.rookTable = [
            [0,  0,  0,  0,  0,  0,  0,  0],
            [5, 10, 10, 10, 10, 10, 10,  5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [-5,  0,  0,  0,  0,  0,  0, -5],
            [0,  0,  0,  5,  5,  0,  0,  0]
        ];
        
        this.queenTable = [
            [-20,-10,-10, -5, -5,-10,-10,-20],
            [-10,  0,  0,  0,  0,  0,  0,-10],
            [-10,  0,  5,  5,  5,  5,  0,-10],
            [-5,  0,  5,  5,  5,  5,  0, -5],
            [0,  0,  5,  5,  5,  5,  0, -5],
            [-10,  5,  5,  5,  5,  5,  0,-10],
            [-10,  0,  5,  0,  0,  0,  0,-10],
            [-20,-10,-10, -5, -5,-10,-10,-20]
        ];
        
        this.kingMiddleGameTable = [
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-30,-40,-40,-50,-50,-40,-40,-30],
            [-20,-30,-30,-40,-40,-30,-30,-20],
            [-10,-20,-20,-20,-20,-20,-20,-10],
            [20, 20,  0,  0,  0,  0, 20, 20],
            [20, 30, 10,  0,  0, 10, 30, 20]
        ];
        
        // Opening book - common good opening moves
        this.openingBook = {
            'start': ['e2e4', 'e2e3', 'd2d4', 'g1f3', 'c2c4'],
            'e2e4': ['e7e5', 'c7c5', 'e7e6', 'c7c6'],
            'd2d4': ['d7d5', 'g8f6', 'e7e6'],
            'g1f3': ['d7d5', 'g8f6', 'c7c5']
        };
        
        this.maxDepth = this.getDepthForDifficulty();
        this.nodesSearched = 0;
    }
    
    getDepthForDifficulty() {
        switch(this.difficulty) {
            case 'easy': return 1;
            case 'medium': return 2;
            case 'hard': return 3;  // Depth 3 for fast aggressive play
            default: return 2;
        }
    }

    getBestMove() {
        this.nodesSearched = 0;
        
        // Check opening book first
        if (this.board.moveHistory.length < 4) {
            const bookMove = this.getOpeningBookMove();
            if (bookMove) return bookMove;
        }
        
        const allMoves = this.getAllPossibleMoves();
        if (allMoves.length === 0) return [null, null];
        
        // Easy mode - random move with slight preference for captures
        if (this.difficulty === 'easy') {
            return this.getEasyMove(allMoves);
        }
        
        // Medium/Hard mode - Minimax with Alpha-Beta pruning
        let bestMove = null;
        let bestScore = -Infinity;
        let alpha = -Infinity;
        let beta = Infinity;
        
        // Order moves - prioritize high-value captures and center control for better pruning
        allMoves.sort((a, b) => {
            const [fromA, toA] = a;
            const [fromB, toB] = b;
            const [rowA, colA] = this.board.notationToCoords(toA);
            const [rowB, colB] = this.board.notationToCoords(toB);
            const [fromRowA, fromColA] = this.board.notationToCoords(fromA);
            const [fromRowB, fromColB] = this.board.notationToCoords(fromB);
            
            // Prioritize captures by MVV-LVA (Most Valuable Victim - Least Valuable Attacker)
            const capturedA = this.board.board[rowA][colA];
            const capturedB = this.board.board[rowB][colB];
            const attackerA = this.board.board[fromRowA][fromColA];
            const attackerB = this.board.board[fromRowB][fromColB];
            
            // CHALLENGER MODE: MASSIVE capture priority - 5x multiplier!
            const captureMultiplier = this.difficulty === 'hard' ? 5 : 1;
            const scoreA = capturedA ? (this.pieceValues[capturedA.pieceType] * captureMultiplier - this.pieceValues[attackerA.pieceType] / 10) : 0;
            const scoreB = capturedB ? (this.pieceValues[capturedB.pieceType] * captureMultiplier - this.pieceValues[attackerB.pieceType] / 10) : 0;
            
            return scoreB - scoreA;
        });
        
        for (const [fromPos, toPos] of allMoves) {
            const score = this.simulateMove(fromPos, toPos, () => {
                return -this.minimax(this.maxDepth - 1, -beta, -alpha, false);
            });
            
            if (score > bestScore) {
                bestScore = score;
                bestMove = [fromPos, toPos];
            }
            
            alpha = Math.max(alpha, score);
            if (beta <= alpha) break; // Alpha-Beta pruning
        }
        
        console.log(`AI searched ${this.nodesSearched} positions at depth ${this.maxDepth}`);
        return bestMove || allMoves[0];
    }
    
    getEasyMove(allMoves) {
        // Easy mode: prefer captures, otherwise random
        const captures = allMoves.filter(([from, to]) => {
            const [row, col] = this.board.notationToCoords(to);
            return this.board.board[row][col] !== null;
        });
        
        if (captures.length > 0 && Math.random() > 0.3) {
            return captures[Math.floor(Math.random() * captures.length)];
        }
        
        return allMoves[Math.floor(Math.random() * allMoves.length)];
    }
    
    getOpeningBookMove() {
        if (this.board.moveHistory.length === 0) {
            const moves = this.openingBook['start'];
            const move = moves[Math.floor(Math.random() * moves.length)];
            return [move.substring(0, 2), move.substring(2, 4)];
        }
        
        const lastMove = this.board.moveHistory[this.board.moveHistory.length - 1];
        const lastMoveStr = lastMove[0] + lastMove[1];
        
        if (this.openingBook[lastMoveStr]) {
            const responses = this.openingBook[lastMoveStr];
            const move = responses[Math.floor(Math.random() * responses.length)];
            return [move.substring(0, 2), move.substring(2, 4)];
        }
        
        return null;
    }
    
    minimax(depth, alpha, beta, isMaximizing) {
        this.nodesSearched++;
        
        if (depth === 0) {
            // Fast evaluation - no quiescence for speed
            return this.evaluatePosition();
        }
        
        const color = isMaximizing ? this.color : (this.color === 'white' ? 'black' : 'white');
        let allMoves = this.getAllPossibleMovesForColor(color);
        
        if (allMoves.length === 0) {
            if (this.board.isInCheck(color)) {
                return isMaximizing ? -20000 : 20000; // Checkmate
            }
            return 0; // Stalemate
        }
        
        // Order moves for better pruning - prioritize captures for both AI and opponent
        allMoves = this.orderMoves(allMoves);
        
        if (isMaximizing) {
            let maxScore = -Infinity;
            for (const [fromPos, toPos] of allMoves) {
                const score = this.simulateMove(fromPos, toPos, () => {
                    return this.minimax(depth - 1, alpha, beta, false);
                });
                maxScore = Math.max(maxScore, score);
                alpha = Math.max(alpha, score);
                if (beta <= alpha) break;
            }
            return maxScore;
        } else {
            let minScore = Infinity;
            for (const [fromPos, toPos] of allMoves) {
                const score = this.simulateMove(fromPos, toPos, () => {
                    return this.minimax(depth - 1, alpha, beta, true);
                });
                minScore = Math.min(minScore, score);
                beta = Math.min(beta, score);
                if (beta <= alpha) break;
            }
            return minScore;
        }
    }
    
    orderMoves(moves) {
        // Order moves by capture value for better alpha-beta pruning
        return moves.sort((a, b) => {
            const [fromA, toA] = a;
            const [fromB, toB] = b;
            const [rowA, colA] = this.board.notationToCoords(toA);
            const [rowB, colB] = this.board.notationToCoords(toB);
            const [fromRowA, fromColA] = this.board.notationToCoords(fromA);
            const [fromRowB, fromColB] = this.board.notationToCoords(fromB);
            
            const capturedA = this.board.board[rowA][colA];
            const capturedB = this.board.board[rowB][colB];
            const attackerA = this.board.board[fromRowA][fromColA];
            const attackerB = this.board.board[fromRowB][fromColB];
            
            const scoreA = capturedA ? (this.pieceValues[capturedA.pieceType] - this.pieceValues[attackerA.pieceType] / 10) : 0;
            const scoreB = capturedB ? (this.pieceValues[capturedB.pieceType] - this.pieceValues[attackerB.pieceType] / 10) : 0;
            
            return scoreB - scoreA;
        });
    }
    
    simulateMove(fromPos, toPos, callback) {
        const [fromRow, fromCol] = this.board.notationToCoords(fromPos);
        const [toRow, toCol] = this.board.notationToCoords(toPos);
        
        const piece = this.board.board[fromRow][fromCol];
        const captured = this.board.board[toRow][toCol];
        const hadMoved = piece.hasMoved;
        const oldTurn = this.board.currentTurn;
        const oldEnPassant = this.board.enPassantTarget;
        
        // Make move
        this.board.board[toRow][toCol] = piece;
        this.board.board[fromRow][fromCol] = null;
        piece.hasMoved = true;
        this.board.currentTurn = this.board.currentTurn === 'white' ? 'black' : 'white';
        
        const result = callback();
        
        // Undo move
        this.board.board[fromRow][fromCol] = piece;
        this.board.board[toRow][toCol] = captured;
        piece.hasMoved = hadMoved;
        this.board.currentTurn = oldTurn;
        this.board.enPassantTarget = oldEnPassant;
        
        return result;
    }
    
    quiescenceSearch(alpha, beta, isMaximizing, depth) {
        // Limit quiescence depth to avoid infinite loops
        if (depth <= 0) {
            return this.evaluatePosition();
        }
        
        const standPat = this.evaluatePosition();
        
        if (isMaximizing) {
            if (standPat >= beta) return beta;
            if (alpha < standPat) alpha = standPat;
            
            // Only search captures
            const color = this.color;
            const captureMoves = this.getCaptureMoves(color);
            
            for (const [fromPos, toPos] of captureMoves) {
                const score = this.simulateMove(fromPos, toPos, () => {
                    return this.quiescenceSearch(alpha, beta, false, depth - 1);
                });
                
                if (score >= beta) return beta;
                if (score > alpha) alpha = score;
            }
            
            return alpha;
        } else {
            if (standPat <= alpha) return alpha;
            if (beta > standPat) beta = standPat;
            
            // Only search captures
            const color = this.color === 'white' ? 'black' : 'white';
            const captureMoves = this.getCaptureMoves(color);
            
            for (const [fromPos, toPos] of captureMoves) {
                const score = this.simulateMove(fromPos, toPos, () => {
                    return this.quiescenceSearch(alpha, beta, true, depth - 1);
                });
                
                if (score <= alpha) return alpha;
                if (score < beta) beta = score;
            }
            
            return beta;
        }
    }
    
    getCaptureMoves(color) {
        const captureMoves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board.board[row][col];
                if (piece && piece.color === color) {
                    const fromPos = this.board.coordsToNotation(row, col);
                    const validMoves = this.board.getValidMoves(fromPos);
                    for (const toPos of validMoves) {
                        const [toRow, toCol] = this.board.notationToCoords(toPos);
                        // Only include captures
                        if (this.board.board[toRow][toCol]) {
                            captureMoves.push([fromPos, toPos]);
                        }
                    }
                }
            }
        }
        // Order captures by MVV-LVA
        return this.orderMoves(captureMoves);
    }
    
    getAllPossibleMoves() {
        return this.getAllPossibleMovesForColor(this.color);
    }
    
    getAllPossibleMovesForColor(color) {
        const allMoves = [];
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board.board[row][col];
                if (piece && piece.color === color) {
                    const fromPos = this.board.coordsToNotation(row, col);
                    const validMoves = this.board.getValidMoves(fromPos);
                    for (const toPos of validMoves) {
                        allMoves.push([fromPos, toPos]);
                    }
                }
            }
        }
        return allMoves;
    }
    
    evaluatePosition() {
        let score = 0;
        let ourPieces = 0;
        let theirPieces = 0;
        let ourMaterial = 0;
        let theirMaterial = 0;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board.board[row][col];
                if (!piece) continue;
                
                let pieceScore = this.pieceValues[piece.pieceType];
                const baseValue = pieceScore;
                pieceScore += this.getPositionValue(piece, row, col);
                
                // Bonus for piece development
                if (piece.hasMoved && ['knight', 'bishop'].includes(piece.pieceType)) {
                    pieceScore += 20;
                }
                
                // King positioning in endgame
                if (piece.pieceType === 'king') {
                    const totalPieces = ourPieces + theirPieces;
                    if (totalPieces < 16) {
                        pieceScore += this.getKingEndgameValue(row, col);
                    }
                }
                
                if (piece.color === this.color) {
                    score += pieceScore;
                    ourPieces++;
                    ourMaterial += baseValue;
                    
                    // CHALLENGER MODE: ZERO TOLERANCE for hanging pieces
                    if (this.difficulty === 'hard' && piece.pieceType !== 'king') {
                        if (this.isPieceAttacked(row, col, piece.color)) {
                            if (!this.isPieceProtected(row, col, piece.color)) {
                                // EXTREME PENALTIES - Zero tolerance for material loss
                                let hangingPenalty;
                                if (piece.pieceType === 'queen') {
                                    hangingPenalty = 5000; // MASSIVE penalty for hanging Queen
                                } else if (piece.pieceType === 'rook') {
                                    hangingPenalty = 2500; // Severe penalty for hanging Rook
                                } else if (piece.pieceType === 'bishop' || piece.pieceType === 'knight') {
                                    hangingPenalty = 1500; // Heavy penalty for hanging minor pieces
                                } else {
                                    hangingPenalty = 500; // Penalty for hanging pawn
                                }
                                
                                score -= hangingPenalty;
                            } else {
                                // Protected pieces under attack still get caution penalty
                                if (piece.pieceType === 'queen') {
                                    score -= 200; // Caution penalty for Queen under attack
                                } else if (piece.pieceType === 'rook') {
                                    score -= 100; // Caution penalty for Rook under attack
                                }
                            }
                        }
                    }
                } else {
                    score -= pieceScore;
                    theirPieces++;
                    theirMaterial += baseValue;
                }
            }
        }
        
        // CHALLENGER MODE: TRIPLE CAPTURE BOUNTY
        if (this.difficulty === 'hard') {
            const materialDiff = ourMaterial - theirMaterial;
            if (materialDiff > 0) {
                // Triple the material advantage as bounty
                score += materialDiff * 3;
            }
        }
        
        // Only calculate mobility at depth > 1 to save time
        if (this.maxDepth > 2) {
            const ourMoves = this.getAllPossibleMovesForColor(this.color).length;
            const theirMoves = this.getAllPossibleMovesForColor(this.color === 'white' ? 'black' : 'white').length;
            score += (ourMoves - theirMoves) * 10;
        }
        
        // CHALLENGER MODE: STRICT CENTER DOMINANCE
        const centerMultiplier = this.difficulty === 'hard' ? 50 : 20;
        score += this.evaluateCenterControl(this.color) * centerMultiplier;
        score -= this.evaluateCenterControl(this.color === 'white' ? 'black' : 'white') * centerMultiplier;
        
        // Material advantage
        if (ourPieces > theirPieces) score += 30;
        
        return score;
    }
    
    isPieceProtected(row, col, color) {
        let protectors = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board.board[r][c];
                if (piece && piece.color === color) {
                    const fromPos = this.board.coordsToNotation(r, c);
                    const toPos = this.board.coordsToNotation(row, col);
                    const moves = this.board.getValidMoves(fromPos);
                    if (moves.includes(toPos)) protectors++;
                }
            }
        }
        return protectors > 0;
    }
    
    isPieceAttacked(row, col, color) {
        const oppColor = color === 'white' ? 'black' : 'white';
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board.board[r][c];
                if (piece && piece.color === oppColor) {
                    const fromPos = this.board.coordsToNotation(r, c);
                    const toPos = this.board.coordsToNotation(row, col);
                    const moves = this.board.getValidMoves(fromPos);
                    if (moves.includes(toPos)) return true;
                }
            }
        }
        return false;
    }
    
    countTotalPieces() {
        let count = 0;
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                if (this.board.board[row][col]) count++;
            }
        }
        return count;
    }
    
    getKingEndgameValue(row, col) {
        const centerDist = Math.abs(row - 3.5) + Math.abs(col - 3.5);
        return (7 - centerDist) * 10;
    }
    
    evaluatePawnStructure(color) {
        let score = 0;
        const pawns = [];
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board.board[row][col];
                if (piece && piece.pieceType === 'pawn' && piece.color === color) {
                    pawns.push([row, col]);
                }
            }
        }
        
        // Passed pawns bonus
        for (const [row, col] of pawns) {
            if (this.isPassedPawn(row, col, color)) score += 50;
        }
        
        // Doubled pawns penalty
        const colCounts = {};
        for (const [, col] of pawns) {
            colCounts[col] = (colCounts[col] || 0) + 1;
        }
        for (const count of Object.values(colCounts)) {
            if (count > 1) score -= 20;
        }
        
        return score;
    }
    
    isPassedPawn(row, col, color) {
        const dir = color === 'white' ? 1 : -1;
        const oppColor = color === 'white' ? 'black' : 'white';
        
        for (let r = row + dir; r >= 0 && r < 8; r += dir) {
            for (let c = Math.max(0, col - 1); c <= Math.min(7, col + 1); c++) {
                const piece = this.board.board[r][c];
                if (piece && piece.pieceType === 'pawn' && piece.color === oppColor) {
                    return false;
                }
            }
        }
        return true;
    }
    
    evaluateKingSafety(color) {
        let safety = 0;
        let kingPos = null;
        
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                const piece = this.board.board[row][col];
                if (piece && piece.pieceType === 'king' && piece.color === color) {
                    kingPos = [row, col];
                    break;
                }
            }
            if (kingPos) break;
        }
        
        if (!kingPos) return 0;
        
        const [kingRow, kingCol] = kingPos;
        const dir = color === 'white' ? 1 : -1;
        
        // Pawn shield
        let shield = 0;
        for (let dc = -1; dc <= 1; dc++) {
            const r = kingRow + dir;
            const c = kingCol + dc;
            if (this.board.isValidPosition(r, c)) {
                const piece = this.board.board[r][c];
                if (piece && piece.pieceType === 'pawn' && piece.color === color) {
                    shield++;
                }
            }
        }
        safety += shield * 15;
        
        return safety;
    }
    
    evaluateCenterControl(color) {
        let control = 0;
        const center = [[3, 3], [3, 4], [4, 3], [4, 4]]; // d5, e5, d4, e4
        
        for (const [row, col] of center) {
            const piece = this.board.board[row][col];
            if (piece && piece.color === color) {
                // CHALLENGER MODE: MASSIVE bonus for occupying center squares
                const occupyBonus = this.difficulty === 'hard' ? 100 : 30;
                control += occupyBonus;
            }
            if (this.isSquareAttackedBy(row, col, color)) {
                // CHALLENGER MODE: Significant bonus for controlling center squares
                const attackBonus = this.difficulty === 'hard' ? 30 : 10;
                control += attackBonus;
            }
        }
        
        return control;
    }
    
    isSquareAttackedBy(row, col, color) {
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const piece = this.board.board[r][c];
                if (piece && piece.color === color) {
                    const fromPos = this.board.coordsToNotation(r, c);
                    const toPos = this.board.coordsToNotation(row, col);
                    const moves = this.board.getValidMoves(fromPos);
                    if (moves.includes(toPos)) return true;
                }
            }
        }
        return false;
    }
    
    getPositionValue(piece, row, col) {
        const adjustedRow = piece.color === 'white' ? row : 7 - row;
        
        switch(piece.pieceType) {
            case 'pawn':
                return this.pawnTable[adjustedRow][col];
            case 'knight':
                return this.knightTable[adjustedRow][col];
            case 'bishop':
                return this.bishopTable[adjustedRow][col];
            case 'rook':
                return this.rookTable[adjustedRow][col];
            case 'queen':
                return this.queenTable[adjustedRow][col];
            case 'king':
                return this.kingMiddleGameTable[adjustedRow][col];
            default:
                return 0;
        }
    }

    evaluateMove(fromPos, toPos) {
        return this.simulateMove(fromPos, toPos, () => {
            return this.evaluatePosition();
        });
    }
}