# ♟️ CHESS MASTER - Fully Functional Chess Game

A complete, intelligent chess game engine with both **Player vs Computer** and **Player vs Player** modes. Available as both a **web-based game** (HTML/CSS/JavaScript) and a **command-line version** (Python).

## 🎮 Features

### Game Modes
- **Mode 1: Player vs Computer** - Play against an intelligent AI opponent
- **Mode 2: Player vs Player** - Two players can play on the same device

### Complete Chess Rules
- ✅ All standard chess piece movements (Pawn, Rook, Knight, Bishop, Queen, King)
- ✅ Special moves: Castling (Kingside & Queenside)
- ✅ En Passant capture
- ✅ Pawn Promotion (to Queen, Rook, Bishop, or Knight)
- ✅ Check, Checkmate, and Stalemate detection
- ✅ Move validation (prevents illegal moves and self-check)

### Smart Computer AI
- Evaluates captures and material advantage
- Controls center squares
- Develops pieces strategically
- Gives check when possible
- Explains its moves after each turn

### Interactive Features
- 🎯 **hint** - Get best move suggestion
- ↩️ **undo** - Undo last move (in PvC mode, undoes both player and computer moves)
- 🏳️ **resign** - Resign from the game
- 📊 **score** - View material score and captured pieces
- 🎨 Beautiful Unicode chess pieces display

## 🚀 How to Run

### 🌐 Web Version (Recommended)
The easiest way to play! No installation required.

1. Simply open `index.html` in your web browser
2. Or double-click the `index.html` file
3. Start playing immediately!

**Features:**
- Beautiful graphical interface
- Click-and-play controls
- Visual move highlights
- Responsive design (works on mobile too!)
- No server or installation needed

### 💻 Command-Line Version
For terminal enthusiasts!

**Prerequisites:**
- Python 3.6 or higher

**Running:**
## 🎮 Web Version - How to Play

### Starting the Game
1. Open `index.html` in your browser
2. You'll see two mode options:
   - **🎮 Player vs Computer** - Play against AI
   - **👥 Player vs Player** - Play with a friend

### Making Moves
1. **Click** on a piece to select it
2. Valid moves will be **highlighted in yellow**
3. **Click** on a highlighted square to move
4. The board updates automatically

### Control Buttons
- **💡 Hint** - Get best move suggestion with visual highlight
- **↩️ Undo** - Undo last move (in PvC mode, undoes both moves)
- **📊 Score** - View material score and captured pieces
- **🏳️ Resign** - Resign from the game
- **🔄 New Game** - Start a fresh game

### Visual Features
- **Green highlight** - Selected piece
- **Yellow highlight** - Valid moves
- **Light green** - Last move made
- **Red pulsing** - King in check
- **Captured pieces** - Shown on sides of board
```bash
python chess_game.py
```

**Features:**
- Text-based interface with Unicode pieces
- Full chess functionality
- Works in any terminal

## 📖 How to Play

### Starting the Game
When you run the game, you'll see:
```
♟️♟️♟️ CHESS MASTER ♟️♟️♟️
========================================

Kaun sa mode chahiye?
1️⃣  Player vs Computer
2️⃣  Player vs Player
3️⃣  Exit
```

Choose your mode by entering `1`, `2`, or `3`.

### Making Moves
You can enter moves in multiple formats:
- `e2 to e4` - Standard format with "to"
- `e2-e4` - Dash format
- `e2e4` - Compact format

### Chess Board Display
```
  a b c d e f g h
  ---------------
8|♜ ♞ ♝ ♛ ♚ ♝ ♞ ♜|8
7|♟ ♟ ♟ ♟ ♟ ♟ ♟ ♟|7
6|· · · · · · · ·|6
5|· · · · · · · ·|5
4|· · · · · · · ·|4
3|· · · · · · · ·|3
2|♙ ♙ ♙ ♙ ♙ ♙ ♙ ♙|2
1|♖ ♘ ♗ ♕ ♔ ♗ ♘ ♖|1
  ---------------
  a b c d e f g h
```

### Chess Pieces
- **White Pieces**: ♙ (Pawn), ♖ (Rook), ♘ (Knight), ♗ (Bishop), ♕ (Queen), ♔ (King)
- **Black Pieces**: ♟ (Pawn), ♜ (Rook), ♞ (Knight), ♝ (Bishop), ♛ (Queen), ♚ (King)

### Special Commands
During your turn, you can use these commands:
- `hint` - Get a suggestion for the best move
- `undo` - Undo the last move
- `resign` - Resign from the game
- `score` - View current material score and captured pieces

### Pawn Promotion
When a pawn reaches the opposite end of the board, you'll be asked:
```
🎉 Pawn promotion! Kisme promote karna hai?
1. Queen (♕/♛)
2. Rook (♖/♜)
3. Bishop (♗/♝)
4. Knight (♘/♞)
```
Choose 1-4 (default is Queen).

## 🎯 Game Examples

### Example 1: Opening Move
```
🎯 Aapki baari (White)

Aapka move (ya 'hint', 'undo', 'resign', 'score'): e2 to e4

✅ Move successful: e2 → e4
```

### Example 2: Getting a Hint
```
🎯 Aapki baari (White)

Aapka move (ya 'hint', 'undo', 'resign', 'score'): hint

💡 Hint: e2 se e4 pe move karo!
```

### Example 3: Computer's Move
```
🤖 Computer ki baari (Black)

🤔 Computer soch raha hai...
💡 Computer ne e7 → e5 move kiya
   Reason: Center control ke liye!
```

### Example 4: Check Warning
```
⚠️ CHECK! white king danger mein hai!
```

### Example 5: Checkmate
```
🎉🎉🎉 CHECKMATE! White jeet gaya! 🎉🎉🎉
```

## 🏆 Game Rules Summary

### Piece Movements
- **Pawn**: Moves forward 1 square (2 squares from starting position), captures diagonally
- **Rook**: Moves horizontally or vertically any number of squares
- **Knight**: Moves in L-shape (2+1 squares)
- **Bishop**: Moves diagonally any number of squares
- **Queen**: Combines Rook and Bishop movements
- **King**: Moves 1 square in any direction

### Special Rules
- **Castling**: King moves 2 squares toward a Rook, Rook jumps over King
  - Conditions: Neither piece has moved, no pieces between them, King not in check
- **En Passant**: Special pawn capture when opponent's pawn moves 2 squares forward
- **Pawn Promotion**: Pawn reaching the opposite end promotes to Queen/Rook/Bishop/Knight
- **Check**: King is under attack and must move to safety
- **Checkmate**: King is in check with no legal moves - game over!
- **Stalemate**: No legal moves available but King not in check - draw!

## 🤖 Computer AI Strategy

The AI evaluates moves based on:
1. **Material Gain**: Prioritizes capturing valuable pieces
2. **Center Control**: Prefers controlling central squares (d4, d5, e4, e5)
3. **Piece Development**: Encourages moving Knights and Bishops early
4. **King Safety**: Avoids moving King in the opening
5. **Tactical Advantage**: Gives check when possible

## 🎨 Language Support

The game supports Hindi, English, and Hinglish:
- Commands work in any language
- Messages are displayed in Hinglish for a fun experience
- All chess notation follows international standards

## 🐛 Troubleshooting

### Unicode Display Issues on Windows
If you see strange characters instead of chess pieces, the game automatically sets UTF-8 encoding. If issues persist:
1. Use Windows Terminal instead of Command Prompt
2. Or use a modern terminal like PowerShell 7+

### Invalid Move Errors
If your move is rejected:
- Check the piece color (is it your turn?)
- Verify the move is legal for that piece
- Ensure the move doesn't put your King in check
- Use the `hint` command to see valid moves

## 📝 Technical Details

### Architecture
- **ChessPiece**: Represents individual chess pieces
- **ChessBoard**: Manages board state, move validation, and game rules
- **ChessAI**: Implements computer opponent logic
- **ChessGame**: Main game controller and user interface

### Move Validation
- Validates piece-specific movement patterns
- Checks for obstructions in path
- Prevents moves that would result in self-check
- Handles special moves (castling, en passant)

### AI Implementation
- Evaluates all legal moves
- Scores moves based on multiple factors
- Adds randomness to avoid predictable play
- Explains reasoning behind moves

## 🎓 Learning Chess

This game is perfect for:
- Learning chess rules and strategies
- Practicing against a computer opponent
- Playing with friends locally
- Understanding chess notation

## 🤝 Contributing

Feel free to enhance the game with:
- Stronger AI algorithms (minimax, alpha-beta pruning)
- Move history display
- Save/load game functionality
- Different difficulty levels
- Time controls
- Online multiplayer

## 📜 License

This project is open source and available for educational purposes.

## 🎉 Enjoy Playing!

Have fun playing chess! Whether you're a beginner learning the game or an experienced player looking for a quick match, CHESS MASTER has you covered.
## 📁 Project Structure

```
Chess/
├── index.html          # Web version - Main HTML file
├── style.css           # Web version - Styling
├── chess-engine.js     # Web version - Chess logic (JavaScript)
├── game.js             # Web version - Game controller & UI
├── chess_game.py       # Terminal version - Complete Python implementation
└── README.md           # This file
```

## 🌐 Web Version Technical Details

### Files Overview

**index.html**
- Main game interface
- Mode selection screen
- Chess board display
- Control buttons and modals
- Promotion and game over dialogs

**style.css**
- Beautiful gradient design
- Responsive layout (mobile-friendly)
- Smooth animations and transitions
- Visual feedback for moves
- Modal styling

**chess-engine.js**
- Complete chess engine in JavaScript
- All piece movement logic
- Move validation
- Check/Checkmate/Stalemate detection
- Special moves (Castling, En Passant, Promotion)
- Computer AI implementation

**game.js**
- Game flow controller
- UI updates and interactions
- Board rendering
- Event handling
- Message display system

### Browser Compatibility
- ✅ Chrome/Edge (Recommended)
- ✅ Firefox
- ✅ Safari
- ✅ Opera
- Works on mobile browsers too!

### No Server Required
The web version runs entirely in the browser using vanilla JavaScript. No backend server, no installation, no dependencies!

**Khelo aur jeeto! 🏆**