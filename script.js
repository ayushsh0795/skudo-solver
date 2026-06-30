const grid = document.getElementById("sudoku-grid");

// Dynamically generate a 9x9 grid of input cells
for (let row = 0; row < 9; row++) {
  for (let col = 0; col < 9; col++) {
    const cell = document.createElement("input");
    cell.type = "text";
    cell.maxLength = "1";
    cell.dataset.row = row;
    cell.dataset.col = col;

    // Validate input: only allow digits 1–9
    cell.addEventListener("input", () => {
      const val = cell.value;
      if (!/^[1-9]$/.test(val)) {
        cell.classList.add("invalid");
        cell.value = "";
      } else {
        cell.classList.remove("invalid");
      }
    });

    // Disable paste to avoid multi-digit or invalid input
    cell.addEventListener("paste", (e) => e.preventDefault());

    grid.appendChild(cell);
  }
}

// Reads the current board state from the grid
function getBoard() {
  const board = Array.from({ length: 9 }, () => []);
  document.querySelectorAll("#sudoku-grid input").forEach((cell) => {
    const r = +cell.dataset.row;
    const c = +cell.dataset.col;
    const val = cell.value;
    board[r][c] = val === "" ? 0 : +val;
  });
  return board;
}

// Updates the grid with a given board state
function setBoard(board) {
  document.querySelectorAll("#sudoku-grid input").forEach((cell) => {
    const r = +cell.dataset.row;
    const c = +cell.dataset.col;
    const value = board[r][c];
    cell.value = value !== 0 ? value : "";
    cell.classList.remove("invalid");
  });
}

// Checks if placing a number is valid according to Sudoku rules
function isValid(board, row, col, num) {
  for (let x = 0; x < 9; x++) {
    if (board[row][x] === num || board[x][col] === num) return false;

    const boxRow = 3 * Math.floor(row / 3) + Math.floor(x / 3);
    const boxCol = 3 * Math.floor(col / 3) + (x % 3);
    if (board[boxRow][boxCol] === num) return false;
  }
  return true;
}

// Recursive backtracking solver
function solve(board) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (board[row][col] === 0) {
        for (let num = 1; num <= 9; num++) {
          if (isValid(board, row, col, num)) {
            board[row][col] = num;
            if (solve(board)) return true;
            board[row][col] = 0;
          }
        }
        return false;
      }
    }
  }
  return true;
}

// Validates the board for duplicate conflicts
function isBoardValid(board) {
  const seen = new Set();

  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = board[r][c];
      if (val === 0) continue;

      const rowKey = `row-${r}-${val}`;
      const colKey = `col-${c}-${val}`;
      const boxKey = `box-${Math.floor(r / 3)}-${Math.floor(c / 3)}-${val}`;

      if (seen.has(rowKey) || seen.has(colKey) || seen.has(boxKey)) {
        return false;
      }

      seen.add(rowKey);
      seen.add(colKey);
      seen.add(boxKey);
    }
  }
  return true;
}

// Handle 'Solve' button click
document.getElementById("solve").addEventListener("click", () => {
  const board = getBoard();

  if (!isBoardValid(board)) {
    alert("Invalid input: There are conflicts in the current puzzle.");
    return;
  }

  if (solve(board)) {
    setBoard(board);
  } else {
    alert("No solution exists for the given input.");
  }
});

// Load a preset example
document.getElementById("load-example").addEventListener("click", () => {
  const example = [
    [5, 3, 0, 0, 7, 0, 0, 0, 0],
    [6, 0, 0, 1, 9, 5, 0, 0, 0],
    [0, 9, 8, 0, 0, 0, 0, 6, 0],
    [8, 0, 0, 0, 6, 0, 0, 0, 3],
    [4, 0, 0, 8, 0, 3, 0, 0, 1],
    [7, 0, 0, 0, 2, 0, 0, 0, 6],
    [0, 6, 0, 0, 0, 0, 2, 8, 0],
    [0, 0, 0, 4, 1, 9, 0, 0, 5],
    [0, 0, 0, 0, 8, 0, 0, 7, 9]
  ];
  setBoard(example);
});

// Clear the grid
document.getElementById("clear").addEventListener("click", () => {
  document.querySelectorAll("#sudoku-grid input").forEach((cell) => {
    cell.value = "";
    cell.classList.remove("invalid");
  });
});
