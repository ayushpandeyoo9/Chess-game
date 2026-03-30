// Game Controller - Handles UI and game flow

let chessBoard = null;
let chessAI = null;
let gameMode = null;
let selectedSquare = null;
let validMoves = [];
let lastMove = null;
let pendingPromotion = null;
let moveHistory = [];
let aiDifficulty = 'medium';
let aiColor = null; // Track AI's color
let whiteTime = 600; // 10 minutes in seconds
let blackTime = 600;
let timerInterval = null;
let soundEnabled = true;
let useTimer = true;
let isPaused = false;
let whitePlayerName = '';
let blackPlayerName = '';

// Sound effects (simple beep sounds)
const sounds = {
    move: () => playTone(200, 100),
    capture: () => playTone(300, 150),
    check: () => playTone(400, 200),
    gameOver: () => playTone(150, 300)
};

function playTone(frequency, duration) {
    if (!soundEnabled) return;
    try {
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        oscillator.frequency.value = frequency;
        oscillator.type = 'sine';
        
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration / 1000);
        
        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + duration / 1000);
    } catch (e) {
        // Audio not supported
    }
}

// Initialize game
function startGame(mode, difficulty = 'medium', withTimer = true, timeInSeconds = 600, playerColor = 'white') {
    gameMode = mode;
    aiDifficulty = difficulty;
    useTimer = withTimer;
    chessBoard = new ChessBoard();
    moveHistory = [];
    whiteTime = timeInSeconds;
    blackTime = timeInSeconds;
    
    // Set AI color globally
    aiColor = playerColor === 'white' ? 'black' : 'white';
    
    if (mode === 1) {
        chessAI = new ChessAI(chessBoard, aiColor, difficulty);
    }
    
    // Hide all selection screens, show game screen
    document.getElementById('mode-selection').classList.remove('active');
    document.getElementById('difficulty-selection').classList.remove('active');
    document.getElementById('timer-selection').classList.remove('active');
    document.getElementById('game-screen').classList.add('active');
    
    // Show/hide timer based on selection
    const timerSection = document.querySelector('.timer-section');
    if (timerSection) {
        timerSection.style.display = useTimer ? 'block' : 'none';
    }
    
    // Initialize board display
    createBoardDisplay();
    updateBoard();
    updateTurnIndicator();
    updateMoveHistory();
    
    // Setup player name inputs
    setupPlayerNameInputs();
    
    if (useTimer) {
        startTimer();
    }
    
    // Format difficulty name for display
    let difficultyName = '';
    if (mode === 1) {
        if (difficulty === 'easy') difficultyName = 'Easy';
        else if (difficulty === 'medium') difficultyName = 'Medium';
        else if (difficulty === 'hard') difficultyName = 'Training Partner';
    }
    
    const difficultyText = mode === 1 ? ` in ${difficultyName} mode` : '';
    const timerText = useTimer ? ` with ${Math.floor(timeInSeconds/60)} min timer` : ' without timer';
    const colorText = mode === 1 ? ` - You are playing as ${playerColor === 'white' ? 'White' : 'Black'}` : ' - Player 1 (White) starts';
    showMessage(`Game started${difficultyText}${timerText}${colorText}`, 'success');
    
    // If player is black, computer makes first move
    if (mode === 1 && playerColor === 'black') {
        setTimeout(makeComputerMove, 1000);
    }
}

// Setup player name inputs
function setupPlayerNameInputs() {
    const whiteInput = document.getElementById('white-player-name');
    const blackInput = document.getElementById('black-player-name');
    
    if (whiteInput) {
        whiteInput.value = whitePlayerName;
        whiteInput.addEventListener('input', (e) => {
            whitePlayerName = e.target.value;
        });
        whiteInput.addEventListener('keydown', (e) => {
            if (isPaused) return; // Allow typing when paused
            if (e.key === 'Enter') {
                e.target.blur();
            }
        });
    }
    
    if (blackInput) {
        blackInput.value = blackPlayerName;
        blackInput.addEventListener('input', (e) => {
            blackPlayerName = e.target.value;
        });
        blackInput.addEventListener('keydown', (e) => {
            if (isPaused) return; // Allow typing when paused
            if (e.key === 'Enter') {
                e.target.blur();
            }
        });
    }
}

// Create chess board HTML
function createBoardDisplay() {
    const boardElement = document.getElementById('chess-board');
    boardElement.innerHTML = '';
    
    // Create squares (from row 7 to 0 for proper display)
    for (let row = 7; row >= 0; row--) {
        for (let col = 0; col < 8; col++) {
            const square = document.createElement('div');
            square.className = 'square ' + ((row + col) % 2 === 0 ? 'dark' : 'light');
            square.dataset.row = row;
            square.dataset.col = col;
            square.dataset.pos = chessBoard.coordsToNotation(row, col);
            square.onclick = () => handleSquareClick(row, col);
            boardElement.appendChild(square);
        }
    }
}

// Update board display
function updateBoard() {
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const pos = chessBoard.coordsToNotation(row, col);
            const square = document.querySelector(`[data-pos="${pos}"]`);
            const piece = chessBoard.board[row][col];
            
            if (square) {
                square.textContent = piece ? piece.toString() : '';
                
                // Remove all special classes
                square.classList.remove('selected', 'valid-move', 'last-move', 'check');
                
                // Highlight last move
                if (lastMove && (lastMove.from === pos || lastMove.to === pos)) {
                    square.classList.add('last-move');
                }
                
                // Highlight king in check
                if (piece && piece.pieceType === 'king' && chessBoard.isInCheck(piece.color)) {
                    square.classList.add('check');
                }
            }
        }
    }
    
    // Update captured pieces
    updateCapturedPieces();
    updateTimer();
}

// Handle square click
function handleSquareClick(row, col) {
    // Block all moves when game is paused
    if (isPaused) {
        showMessage('⏸️ Game is paused! Please resume first', 'warning');
        return;
    }
    
    const pos = chessBoard.coordsToNotation(row, col);
    const piece = chessBoard.board[row][col];
    
    // If a square is already selected
    if (selectedSquare) {
        const selectedPos = chessBoard.coordsToNotation(selectedSquare.row, selectedSquare.col);
        
        // Try to make move
        if (validMoves.includes(pos)) {
            makeMove(selectedPos, pos);
        } else if (piece && piece.color === chessBoard.currentTurn) {
            // Select different piece
            selectSquare(row, col);
        } else {
            // Deselect
            deselectSquare();
        }
    } else {
        // Select square if it has a piece of current turn
        if (piece && piece.color === chessBoard.currentTurn) {
            selectSquare(row, col);
        }
    }
}

// Select a square
function selectSquare(row, col) {
    deselectSquare();
    
    selectedSquare = { row, col };
    const pos = chessBoard.coordsToNotation(row, col);
    validMoves = chessBoard.getValidMoves(pos);
    
    // Highlight selected square
    const square = document.querySelector(`[data-pos="${pos}"]`);
    if (square) {
        square.classList.add('selected');
    }
    
    // Highlight valid moves
    validMoves.forEach(movePos => {
        const moveSquare = document.querySelector(`[data-pos="${movePos}"]`);
        if (moveSquare) {
            moveSquare.classList.add('valid-move');
        }
    });
}

// Deselect square
function deselectSquare() {
    if (selectedSquare) {
        const pos = chessBoard.coordsToNotation(selectedSquare.row, selectedSquare.col);
        const square = document.querySelector(`[data-pos="${pos}"]`);
        if (square) {
            square.classList.remove('selected');
        }
    }
    
    // Remove valid move highlights
    validMoves.forEach(movePos => {
        const moveSquare = document.querySelector(`[data-pos="${movePos}"]`);
        if (moveSquare) {
            moveSquare.classList.remove('valid-move');
        }
    });
    
    selectedSquare = null;
    validMoves = [];
}

// Make a move
function makeMove(fromPos, toPos) {
    const [fromRow, fromCol] = chessBoard.notationToCoords(fromPos);
    const [toRow, toCol] = chessBoard.notationToCoords(toPos);
    const piece = chessBoard.board[fromRow][fromCol];
    const captured = chessBoard.board[toRow][toCol];
    
    // Check for pawn promotion
    if (piece.pieceType === 'pawn') {
        if ((piece.color === 'white' && toRow === 7) || (piece.color === 'black' && toRow === 0)) {
            pendingPromotion = { fromPos, toPos };
            showPromotionModal(piece.color);
            return;
        }
    }
    
    // Make the move
    if (chessBoard.makeMove(fromPos, toPos)) {
        lastMove = { from: fromPos, to: toPos };
        moveHistory.push({
            from: fromPos,
            to: toPos,
            piece: piece.toString(),
            captured: captured ? captured.toString() : null,
            moveNumber: Math.floor(moveHistory.length / 2) + 1
        });
        
        // Play sound
        if (captured) {
            sounds.capture();
        } else {
            sounds.move();
        }
        
        deselectSquare();
        updateBoard();
        updateTurnIndicator();
        updateMoveHistory();
        
        showMessage(`✅ Move successful: ${fromPos} → ${toPos}`, 'success');
        
        // Check game status
        if (checkGameStatus()) {
            return;
        }
        
        // Computer's turn in Player vs Computer mode
        if (gameMode === 1 && chessBoard.currentTurn === aiColor) {
            setTimeout(makeComputerMove, 500);
        }
    } else {
        showMessage('❌ Invalid move!', 'error');
    }
}

// Make computer move
function makeComputerMove() {
    showMessage('🤔 Computer is thinking...', 'info');
    
    // Use setTimeout to prevent UI freezing - allows timer to keep running
    setTimeout(() => {
        const [fromPos, toPos] = chessAI.getBestMove();
        
        if (!fromPos) {
            showMessage('Computer has no valid moves!', 'error');
            return;
        }
        
        const [fromRow, fromCol] = chessBoard.notationToCoords(fromPos);
        const [toRow, toCol] = chessBoard.notationToCoords(toPos);
        const piece = chessBoard.board[fromRow][fromCol];
        const target = chessBoard.board[toRow][toCol];
        
        chessBoard.makeMove(fromPos, toPos);
        lastMove = { from: fromPos, to: toPos };
        moveHistory.push({
            from: fromPos,
            to: toPos,
            piece: piece.toString(),
            captured: target ? target.toString() : null,
            moveNumber: Math.floor(moveHistory.length / 2) + 1
        });
        
        // Play sound
        if (target) {
            sounds.capture();
        } else {
            sounds.move();
        }
        
        updateBoard();
        updateTurnIndicator();
        updateMoveHistory();
        
        // Explain move
        let reason = 'Position improve karne ke liye!';
        if (target) {
            reason = `${target.toString()} capture karne ke liye!`;
        } else {
            const centerSquares = [[3, 3], [3, 4], [4, 3], [4, 4]];
            if (centerSquares.some(([r, c]) => r === toRow && c === toCol)) {
                reason = 'Center control ke liye!';
            }
        }
        
        showMessage(`💡 Computer ne ${fromPos} → ${toPos} move kiya<br>Reason: ${reason}`, 'info');
        
        checkGameStatus();
    }, 1000);
}

// Get player name or color
function getPlayerName(color) {
    if (color === 'white') {
        return whitePlayerName || 'White';
    } else {
        return blackPlayerName || 'Black';
    }
}

// Check game status
function checkGameStatus() {
    const currentColor = chessBoard.currentTurn;
    
    if (chessBoard.isCheckmate(currentColor)) {
        const winnerColor = currentColor === 'white' ? 'black' : 'white';
        const winnerName = getPlayerName(winnerColor);
        sounds.gameOver();
        stopTimer();
        showGameOver(`🎉 CHECKMATE! ${winnerName} wins!`);
        return true;
    }
    
    if (chessBoard.isStalemate(currentColor)) {
        sounds.gameOver();
        stopTimer();
        showGameOver('🤝 STALEMATE! Game is a draw!');
        return true;
    }
    
    if (chessBoard.isInCheck(currentColor)) {
        sounds.check();
        showMessage(`⚠️ CHECK! ${currentColor} king danger mein hai!`, 'warning');
    }
    
    return false;
}

// Update turn indicator
function updateTurnIndicator() {
    const indicator = document.getElementById('turn-indicator');
    const turn = chessBoard.currentTurn;
    
    if (gameMode === 1) {
        if (turn === 'white') {
            indicator.textContent = '🎯 Your turn (White)';
        } else {
            indicator.textContent = '🤖 Computer\'s turn (Black)';
        }
    } else {
        if (turn === 'white') {
            indicator.textContent = '🎯 Player 1\'s turn (White)';
        } else {
            indicator.textContent = '🎯 Player 2\'s turn (Black)';
        }
    }
}

// Update captured pieces
function updateCapturedPieces() {
    const whiteCaptured = document.getElementById('white-captured-list');
    const blackCaptured = document.getElementById('black-captured-list');
    
    whiteCaptured.innerHTML = chessBoard.capturedPieces.white.map(p => p.toString()).join(' ');
    blackCaptured.innerHTML = chessBoard.capturedPieces.black.map(p => p.toString()).join(' ');
}

// Update move history
function updateMoveHistory() {
    const historyElement = document.getElementById('move-history-list');
    if (!historyElement) return;
    
    historyElement.innerHTML = '';
    
    for (let i = 0; i < moveHistory.length; i += 2) {
        const moveNum = Math.floor(i / 2) + 1;
        const whiteMove = moveHistory[i];
        const blackMove = moveHistory[i + 1];
        
        const row = document.createElement('div');
        row.className = 'history-row';
        
        let html = `<span class="move-num">${moveNum}.</span>`;
        html += `<span class="move-white">${whiteMove.from}-${whiteMove.to}</span>`;
        if (blackMove) {
            html += `<span class="move-black">${blackMove.from}-${blackMove.to}</span>`;
        }
        
        row.innerHTML = html;
        historyElement.appendChild(row);
    }
    
    // Smooth scroll to bottom within move history panel only
    const historyContainer = historyElement.parentElement;
    if (historyContainer) {
        historyContainer.scrollTop = historyContainer.scrollHeight;
    }
}

// Timer functions
function startTimer() {
    if (!useTimer) return;
    
    stopTimer();
    isPaused = false;
    updatePauseButton();
    
    timerInterval = setInterval(() => {
        if (!isPaused) {
            if (chessBoard.currentTurn === 'white') {
                whiteTime--;
                if (whiteTime <= 0) {
                    stopTimer();
                    const winnerName = getPlayerName('black');
                    showGameOver(`⏰ Time up! ${winnerName} wins!`);
                }
            } else {
                blackTime--;
                if (blackTime <= 0) {
                    stopTimer();
                    const winnerName = getPlayerName('white');
                    showGameOver(`⏰ Time up! ${winnerName} wins!`);
                }
            }
            updateTimer();
        }
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function updateTimer() {
    if (!useTimer) return;
    
    const whiteTimerEl = document.getElementById('white-timer');
    const blackTimerEl = document.getElementById('black-timer');
    
    if (whiteTimerEl) {
        whiteTimerEl.textContent = formatTime(whiteTime);
        whiteTimerEl.className = 'timer' + (chessBoard.currentTurn === 'white' ? ' active' : '');
    }
    if (blackTimerEl) {
        blackTimerEl.textContent = formatTime(blackTime);
        blackTimerEl.className = 'timer' + (chessBoard.currentTurn === 'black' ? ' active' : '');
    }
}

function formatTime(seconds) {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
}

// Show message
function showMessage(message, type = 'info') {
    const messageBox = document.getElementById('message-box');
    messageBox.innerHTML = message;
    messageBox.className = 'message-box ' + type;
}

// Get hint
function getHint() {
    // Block hint when game is paused
    if (isPaused) {
        showMessage('⏸️ Game is paused! Please resume first', 'warning');
        return;
    }
    
    const allMoves = [];
    
    for (let row = 0; row < 8; row++) {
        for (let col = 0; col < 8; col++) {
            const piece = chessBoard.board[row][col];
            if (piece && piece.color === chessBoard.currentTurn) {
                const fromPos = chessBoard.coordsToNotation(row, col);
                const validMoves = chessBoard.getValidMoves(fromPos);
                for (const toPos of validMoves) {
                    allMoves.push([fromPos, toPos]);
                }
            }
        }
    }
    
    if (allMoves.length === 0) {
        showMessage('No valid moves available!', 'error');
        return;
    }
    
    // Use AI to find best move
    const tempAI = new ChessAI(chessBoard, chessBoard.currentTurn, 'medium');
    const bestMove = tempAI.getBestMove();
    
    if (!bestMove || !bestMove[0]) {
        showMessage('💡 Hint: Any move is fine!', 'info');
        return;
    }
    
    showMessage(`💡 Hint: ${bestMove[0]} se ${bestMove[1]} pe move karo!`, 'info');
    
    // Highlight hint
    const fromSquare = document.querySelector(`[data-pos="${bestMove[0]}"]`);
    const toSquare = document.querySelector(`[data-pos="${bestMove[1]}"]`);
    
    if (fromSquare && toSquare) {
        fromSquare.style.boxShadow = '0 0 20px #ffd700';
        toSquare.style.boxShadow = '0 0 20px #ffd700';
        
        setTimeout(() => {
            fromSquare.style.boxShadow = '';
            toSquare.style.boxShadow = '';
        }, 2000);
    }
}

// Undo move
function undoMove() {
    // Block undo when game is paused
    if (isPaused) {
        showMessage('⏸️ Game is paused! Please resume first', 'warning');
        return;
    }
    
    if (chessBoard.undoLastMove()) {
        // In Player vs Computer, undo computer's move too
        if (gameMode === 1) {
            chessBoard.undoLastMove();
            moveHistory.pop();
        }
        
        moveHistory.pop();
        lastMove = null;
        deselectSquare();
        updateBoard();
        updateTurnIndicator();
        updateMoveHistory();
        showMessage('✅ Last move undone!', 'success');
    } else {
        showMessage('❌ No moves to undo!', 'error');
    }
}

// Show score
function showScore() {
    const scores = chessBoard.getMaterialScore();
    const advantage = scores.white - scores.black;
    
    let content = `
        <h3>Material Score:</h3>
        <p>White: ${scores.white} points</p>
        <p>Black: ${scores.black} points</p>
        <br>
    `;
    
    if (advantage > 0) {
        content += `<p style="color: #667eea; font-weight: bold;">White ${advantage} points aage hai! 🏆</p>`;
    } else if (advantage < 0) {
        content += `<p style="color: #667eea; font-weight: bold;">Black ${Math.abs(advantage)} points aage hai! 🏆</p>`;
    } else {
        content += `<p style="color: #667eea; font-weight: bold;">Game barabar hai! ⚖️</p>`;
    }
    
    content += '<h3>Captured Pieces:</h3>';
    
    if (chessBoard.capturedPieces.white.length > 0) {
        content += `<p>White ne capture kiya: ${chessBoard.capturedPieces.white.map(p => p.toString()).join(' ')}</p>`;
    } else {
        content += '<p>White ne koi piece capture nahi kiya</p>';
    }
    
    if (chessBoard.capturedPieces.black.length > 0) {
        content += `<p>Black ne capture kiya: ${chessBoard.capturedPieces.black.map(p => p.toString()).join(' ')}</p>`;
    } else {
        content += '<p>Black ne koi piece capture nahi kiya</p>';
    }
    
    content += `<h3>Move Count:</h3><p>Total moves: ${moveHistory.length}</p>`;
    
    document.getElementById('score-content').innerHTML = content;
    document.getElementById('score-modal').classList.add('active');
}

// Close score modal
function closeScoreModal() {
    document.getElementById('score-modal').classList.remove('active');
}

// Resign
function resign() {
    // Block resign when game is paused
    if (isPaused) {
        showMessage('⏸️ Game is paused! Please resume first', 'warning');
        return;
    }
    
    const resignerName = getPlayerName(chessBoard.currentTurn);
    const winnerColor = chessBoard.currentTurn === 'white' ? 'black' : 'white';
    const winnerName = getPlayerName(winnerColor);
    stopTimer();
    showGameOver(`🏳️ ${resignerName} resigned!<br>🎉 ${winnerName} wins!`);
}

// New game
function newGame() {
    stopTimer();
    document.getElementById('game-screen').classList.remove('active');
    document.getElementById('mode-selection').classList.add('active');
    document.getElementById('gameover-modal').classList.remove('active');
    
    chessBoard = null;
    chessAI = null;
    gameMode = null;
    selectedSquare = null;
    validMoves = [];
    lastMove = null;
    pendingPromotion = null;
    moveHistory = [];
}

// Show promotion modal
function showPromotionModal(color) {
    const modal = document.getElementById('promotion-modal');
    
    // Update piece colors in modal
    const pieces = {
        'white': { 'queen': '♕', 'rook': '♖', 'bishop': '♗', 'knight': '♘' },
        'black': { 'queen': '♛', 'rook': '♜', 'bishop': '♝', 'knight': '♞' }
    };
    
    document.getElementById('promo-queen').textContent = pieces[color].queen;
    document.getElementById('promo-rook').textContent = pieces[color].rook;
    document.getElementById('promo-bishop').textContent = pieces[color].bishop;
    document.getElementById('promo-knight').textContent = pieces[color].knight;
    
    modal.classList.add('active');
}

// Select promotion
function selectPromotion(pieceType) {
    document.getElementById('promotion-modal').classList.remove('active');
    
    if (pendingPromotion) {
        const { fromPos, toPos } = pendingPromotion;
        
        if (chessBoard.makeMove(fromPos, toPos, pieceType)) {
            lastMove = { from: fromPos, to: toPos };
            deselectSquare();
            updateBoard();
            updateTurnIndicator();
            updateMoveHistory();
            
            showMessage(`✅ Pawn promoted to ${pieceType}!`, 'success');
            
            // Check game status
            if (checkGameStatus()) {
                return;
            }
            
            // Computer's turn in Player vs Computer mode
            if (gameMode === 1 && chessBoard.currentTurn === aiColor) {
                setTimeout(makeComputerMove, 500);
            }
        }
        
        pendingPromotion = null;
    }
}

// Show game over modal
function showGameOver(message) {
    document.getElementById('gameover-message').innerHTML = message;
    document.getElementById('gameover-modal').classList.add('active');
}

// Toggle sound
function toggleSound() {
    soundEnabled = !soundEnabled;
    const btn = document.getElementById('sound-toggle');
    if (btn) {
        btn.textContent = soundEnabled ? '🔊 Sound' : '🔇 Mute';
    }
    showMessage(soundEnabled ? '🔊 Sound enabled!' : '🔇 Sound muted!', 'info');
}

// Pause/Resume timer
function togglePause() {
    isPaused = !isPaused;
    updatePauseButton();
    togglePauseOverlay();
    
    if (isPaused) {
        if (useTimer) {
            showMessage('⏸️ Game paused! Timer stopped', 'info');
        } else {
            showMessage('⏸️ Game paused!', 'info');
        }
    } else {
        if (useTimer) {
            showMessage('▶️ Game resumed! Timer started', 'success');
        } else {
            showMessage('▶️ Game resumed!', 'success');
        }
    }
}

function updatePauseButton() {
    const btn = document.getElementById('pause-toggle');
    if (btn) {
        if (isPaused) {
            btn.textContent = '▶️ Resume';
            btn.style.background = 'linear-gradient(135deg, #28a745 0%, #20c997 100%)';
        } else {
            btn.textContent = '⏸️ Pause';
            btn.style.background = 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)';
        }
    }
}

function togglePauseOverlay() {
    const overlay = document.getElementById('pause-overlay');
    if (overlay) {
        if (isPaused) {
            overlay.classList.add('active');
        } else {
            overlay.classList.remove('active');
        }
    }
}

// Toggle sound
function toggleSound() {
    soundEnabled = !soundEnabled;
    const btn = document.getElementById('sound-toggle');
    if (btn) {
        btn.textContent = soundEnabled ? '🔊 Sound' : '🔇 Mute';
    }
    showMessage(soundEnabled ? '🔊 Sound enabled!' : '🔇 Sound muted!', 'info');
}

// Close modals when clicking outside
window.onclick = function(event) {
    const scoreModal = document.getElementById('score-modal');
    if (event.target === scoreModal) {
        closeScoreModal();
    }
}