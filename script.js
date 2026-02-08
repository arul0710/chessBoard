const boardEl = document.getElementById("board");

const bgSound = document.getElementById("bgSound");
const moveSound = document.getElementById("moveSound");
const captureSound = document.getElementById("captureSound");
const winSound = document.getElementById("winSound");

bgSound.volume = 0.3;

let board = [
    ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
    ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["", "", "", "", "", "", "", ""],
    ["♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙"],
    ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"]
];

let selected = null;
let turn = "white";

function isWhite(p) { return "♙♖♘♗♕♔".includes(p); }
function isBlack(p) { return "♟♜♞♝♛♚".includes(p); }

function createBoard() {
    boardEl.innerHTML = "";
    for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
            const sq = document.createElement("div");
            sq.className = "square " + ((r + c) % 2 === 0 ? "light" : "dark");
            sq.textContent = board[r][c];
            sq.dataset.row = r;
            sq.dataset.col = c;
            if (selected && selected.row === r && selected.col === c) {
                sq.classList.add("selected");
            }
            sq.onclick = handleClick;
            boardEl.appendChild(sq);
        }
    }
}

function getLegalMoves(piece, row, col) {
    let moves = [];

    // PAWN
    if (piece === "♙") {
        // forward
        if (row > 0 && board[row - 1][col] === "")
            moves.push([row - 1, col]);

        // capture
        if (row > 0 && col > 0 && isBlack(board[row - 1][col - 1]))
            moves.push([row - 1, col - 1]);

        if (row > 0 && col < 7 && isBlack(board[row - 1][col + 1]))
            moves.push([row - 1, col + 1]);
    }

    else if (piece === "♟") {
        if (row < 7 && board[row + 1][col] === "")
            moves.push([row + 1, col]);

        if (row < 7 && col > 0 && isWhite(board[row + 1][col - 1]))
            moves.push([row + 1, col - 1]);

        if (row < 7 && col < 7 && isWhite(board[row + 1][col + 1]))
            moves.push([row + 1, col + 1]);
    }

    // OTHER PIECES
    else {
        const dirs = {
            "♖": [[-1, 0], [1, 0], [0, -1], [0, 1]],
            "♜": [[-1, 0], [1, 0], [0, -1], [0, 1]],
            "♘": [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]],
            "♞": [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]],
            "♗": [[-1, -1], [-1, 1], [1, -1], [1, 1]],
            "♝": [[-1, -1], [-1, 1], [1, -1], [1, 1]],
            "♕": [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]],
            "♛": [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]],
            "♔": [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]],
            "♚": [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [-1, 1], [1, -1], [1, 1]]
        };

        const max = "♔♚♘♞".includes(piece) ? 1 : 7;

        for (const [dr, dc] of dirs[piece]) {
            for (let i = 1; i <= max; i++) {
                let r = row + dr * i;
                let c = col + dc * i;
                if (r < 0 || r > 7 || c < 0 || c > 7) break;

                if (board[r][c] === "") {
                    moves.push([r, c]);
                } else {
                    if (
                        (isWhite(piece) && isBlack(board[r][c])) ||
                        (isBlack(piece) && isWhite(board[r][c]))
                    ) {
                        moves.push([r, c]);
                    }
                    break;
                }
            }
        }
    }
    return moves;
}

function handleClick(e) {
    bgSound.play().catch(() => { });
    const r = +e.target.dataset.row;
    const c = +e.target.dataset.col;
    const piece = board[r][c];

    if (selected) {
        const moves = getLegalMoves(board[selected.row][selected.col], selected.row, selected.col);
        if (moves.some(m => m[0] == r && m[1] == c)) {
            if (board[r][c] != "") captureSound.play();
            else moveSound.play();

            board[r][c] = board[selected.row][selected.col];
            board[selected.row][selected.col] = "";

            if (board[r][c] == "♙" && r == 0) board[r][c] = "♕";
            if (board[r][c] == "♟" && r == 7) board[r][c] = "♛";

            turn = turn == "white" ? "black" : "white";
            checkGameOver();
        }
        selected = null;
        createBoard();
    } else {
        if (piece == "") return;
        if (turn == "white" && !isWhite(piece)) return;
        if (turn == "black" && !isBlack(piece)) return;
        selected = { row: r, col: c };
        createBoard();
    }
}

function checkGameOver() {
    let wk = false, bk = false;
    board.flat().forEach(p => {
        if (p == "♔") wk = true;
        if (p == "♚") bk = true;
    });
    if (!wk || !bk) {
        winSound.play();
        setTimeout(() => {
            alert(!wk ? "Black Wins!" : "White Wins!");
            location.reload();
        }, 300);
    }
}

createBoard();
