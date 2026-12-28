/* ============================================================
   Sudoku Solver - script.js

   The board is a 9x9 grid of <input> elements.
   In the code, the puzzle is stored as a 9x9 array of numbers,
   where 0 means "empty cell".

   The solver uses the BACKTRACKING ALGORITHM (explained in the
   comments above solveSudoku).
   ============================================================ */

// A predefined puzzle for the "Load Sample Puzzle" button.
// 0 represents an empty cell.
const SAMPLE_PUZZLE = [
  [5, 3, 0, 0, 7, 0, 0, 0, 0],
  [6, 0, 0, 1, 9, 5, 0, 0, 0],
  [0, 9, 8, 0, 0, 0, 0, 6, 0],
  [8, 0, 0, 0, 6, 0, 0, 0, 3],
  [4, 0, 0, 8, 0, 3, 0, 0, 1],
  [7, 0, 0, 0, 2, 0, 0, 0, 6],
  [0, 6, 0, 0, 0, 0, 2, 8, 0],
  [0, 0, 0, 4, 1, 9, 0, 0, 5],
  [0, 0, 0, 0, 8, 0, 0, 7, 9],
];

/* ------------------------------------------------------------
   createBoard()
   Builds the 9x9 grid of input cells and adds them to the page.
   Each cell only accepts a single digit from 1 to 9.
   ------------------------------------------------------------ */
function createBoard() {
  const board = document.getElementById("board");

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const cell = document.createElement("input");
      cell.type = "text";
      cell.maxLength = 1;
      cell.className = "cell";
      cell.inputMode = "numeric"; // shows the number keypad on phones

      // Add thick borders after columns 3 and 6, and rows 3 and 6,
      // so the 3x3 boxes are clearly visible.
      if (col === 2 || col === 5) {
        cell.classList.add("box-right");
      }
      if (row === 2 || row === 5) {
        cell.classList.add("box-bottom");
      }

      // Only allow the digits 1-9 in a cell.
      // If anything else is typed (letters, symbols, 0),
      // it is removed immediately. Backspace/Delete simply
      // leave the cell empty, which is allowed.
      cell.addEventListener("input", function () {
        if (!/^[1-9]$/.test(cell.value)) {
          cell.value = "";
        }
        // The user changed something, so remove any old
        // error highlighting and message.
        clearErrors();
      });

      board.appendChild(cell);
    }
  }
}

/* ------------------------------------------------------------
   getBoard()
   Reads the values from the input cells and returns them as a
   9x9 array of numbers. Empty cells become 0.
   ------------------------------------------------------------ */
function getBoard() {
  const cells = document.querySelectorAll(".cell");
  const grid = [];

  for (let row = 0; row < 9; row++) {
    grid.push([]); // start a new row
    for (let col = 0; col < 9; col++) {
      const value = cells[row * 9 + col].value;
      grid[row].push(value === "" ? 0 : Number(value));
    }
  }

  return grid;
}

/* ------------------------------------------------------------
   updateBoard(grid)
   Writes a 9x9 array of numbers back into the input cells.
   Cells containing 0 are shown as blank.
   ------------------------------------------------------------ */
function updateBoard(grid) {
  const cells = document.querySelectorAll(".cell");

  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      const value = grid[row][col];
      cells[row * 9 + col].value = value === 0 ? "" : value;
    }
  }
}

/* ------------------------------------------------------------
   findEmptyCell(grid)
   Scans the grid from top-left to bottom-right and returns the
   position [row, col] of the first empty cell (a 0).
   Returns null if there are no empty cells left, which means
   the puzzle is completely filled.
   ------------------------------------------------------------ */
function findEmptyCell(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        return [row, col];
      }
    }
  }
  return null; // no empty cells - the board is full
}

/* ------------------------------------------------------------
   isValid(grid, row, col, num)
   Checks whether "num" can be placed at position (row, col)
   without breaking the Sudoku rules. A number is valid if it
   does not already appear in:
     1. the same row
     2. the same column
     3. the same 3x3 box
   ------------------------------------------------------------ */
function isValid(grid, row, col, num) {
  // 1. Check the row
  for (let c = 0; c < 9; c++) {
    if (grid[row][c] === num) {
      return false;
    }
  }

  // 2. Check the column
  for (let r = 0; r < 9; r++) {
    if (grid[r][col] === num) {
      return false;
    }
  }

  // 3. Check the 3x3 box.
  // First find the top-left corner of the box that (row, col) is in.
  const boxRow = Math.floor(row / 3) * 3;
  const boxCol = Math.floor(col / 3) * 3;

  for (let r = boxRow; r < boxRow + 3; r++) {
    for (let c = boxCol; c < boxCol + 3; c++) {
      if (grid[r][c] === num) {
        return false;
      }
    }
  }

  // The number does not clash with anything, so it is valid.
  return true;
}

/* ------------------------------------------------------------
   solveSudoku(grid)  -  THE BACKTRACKING ALGORITHM

   Backtracking is a "try, and undo if it fails" strategy.
   We fill the board one empty cell at a time. If we ever reach
   a cell where no number fits, we know an earlier guess was
   wrong, so we go back (BACKTRACK), erase that guess, and try
   the next number instead.

   How the recursion works:
   1. Find the first empty cell.
      - If there is none, every cell is filled correctly,
        so the puzzle is solved. Return true.
   2. Try each number from 1 to 9 in that cell:
      a. If the number is valid (no clash in its row, column
         or 3x3 box), place it in the cell.
      b. Then call solveSudoku() again (recursion) to solve
         the REST of the board. Each recursive call handles
         the next empty cell, so the calls go deeper and
         deeper until the board is full or a dead end is hit.
      c. If that recursive call returns true, the whole board
         was completed - pass the success back up.
      d. If it returns false, our number led to a dead end
         somewhere further along. This is when we BACKTRACK:
         reset the cell to 0 and let the loop try the next
         number.
   3. If none of the numbers 1-9 work in this cell, return
      false. This tells the PREVIOUS call that ITS number was
      wrong too, so it backtracks as well.

   Why backtracking is used: we cannot know in advance which
   number belongs in a cell, so we must guess. Backtracking
   guarantees that every wrong guess is undone and every
   possibility is eventually explored, so if a solution
   exists, this algorithm will always find it.
   ------------------------------------------------------------ */
function solveSudoku(grid) {
  const emptyCell = findEmptyCell(grid);

  // Base case: no empty cell means the puzzle is solved.
  if (emptyCell === null) {
    return true;
  }

  const row = emptyCell[0];
  const col = emptyCell[1];

  // Try every number from 1 to 9 in this cell.
  for (let num = 1; num <= 9; num++) {
    if (isValid(grid, row, col, num)) {
      grid[row][col] = num; // place the number (a guess)

      // Recursive step: try to solve the rest of the board.
      if (solveSudoku(grid)) {
        return true; // the guess worked all the way to the end
      }

      // BACKTRACK: the guess led to a dead end further along,
      // so erase it and let the loop try the next number.
      grid[row][col] = 0;
    }
  }

  // No number fits here. Tell the previous call to backtrack.
  return false;
}

/* ------------------------------------------------------------
   Messages and error highlighting
   ------------------------------------------------------------ */

// Show a message below the buttons.
// "type" is either "error" (red) or "success" (green).
function showMessage(text, type) {
  const message = document.getElementById("message");
  message.textContent = text;
  message.className = "message " + type;
}

// Remove the message and any red error highlighting from cells.
function clearErrors() {
  const message = document.getElementById("message");
  message.textContent = "";
  message.className = "message";

  const cells = document.querySelectorAll(".cell");
  for (let i = 0; i < cells.length; i++) {
    cells[i].classList.remove("error");
  }
}

// Highlight the given cells in red so the user can see
// exactly where the problem is.
// "positions" is a list of [row, col] pairs.
function markErrorCells(positions) {
  const cells = document.querySelectorAll(".cell");
  for (let i = 0; i < positions.length; i++) {
    const row = positions[i][0];
    const col = positions[i][1];
    cells[row * 9 + col].classList.add("error");
  }
}

/* ------------------------------------------------------------
   findDuplicates(grid)
   Checks the user's input BEFORE solving. Sudoku rules say a
   number may appear only once per row, column and 3x3 box.
   If the user typed a duplicate, the puzzle can never be
   solved, so we report exactly where the duplicate is.

   Returns an object like:
     { reason: "the number 5 appears more than once in row 3",
       cells: [[2, 0], [2, 7]] }
   or null if the input follows the rules.
   ------------------------------------------------------------ */
function findDuplicates(grid) {
  // Check every row for each number 1-9.
  for (let row = 0; row < 9; row++) {
    for (let num = 1; num <= 9; num++) {
      const positions = [];
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === num) {
          positions.push([row, col]);
        }
      }
      if (positions.length > 1) {
        return {
          reason:
            "the number " + num + " appears more than once in row " + (row + 1),
          cells: positions,
        };
      }
    }
  }

  // Check every column for each number 1-9.
  for (let col = 0; col < 9; col++) {
    for (let num = 1; num <= 9; num++) {
      const positions = [];
      for (let row = 0; row < 9; row++) {
        if (grid[row][col] === num) {
          positions.push([row, col]);
        }
      }
      if (positions.length > 1) {
        return {
          reason:
            "the number " +
            num +
            " appears more than once in column " +
            (col + 1),
          cells: positions,
        };
      }
    }
  }

  // Check every 3x3 box for each number 1-9.
  // (boxRow, boxCol) is the top-left corner of each box.
  for (let boxRow = 0; boxRow < 9; boxRow += 3) {
    for (let boxCol = 0; boxCol < 9; boxCol += 3) {
      for (let num = 1; num <= 9; num++) {
        const positions = [];
        for (let row = boxRow; row < boxRow + 3; row++) {
          for (let col = boxCol; col < boxCol + 3; col++) {
            if (grid[row][col] === num) {
              positions.push([row, col]);
            }
          }
        }
        if (positions.length > 1) {
          return {
            reason:
              "the number " +
              num +
              " appears more than once in the 3\u00D73 box at rows " +
              (boxRow + 1) +
              "\u2013" +
              (boxRow + 3) +
              ", columns " +
              (boxCol + 1) +
              "\u2013" +
              (boxCol + 3),
            cells: positions,
          };
        }
      }
    }
  }

  return null; // no duplicates - the input follows the rules
}

/* ------------------------------------------------------------
   findDeadEndCell(grid)
   Even when the input has no duplicates, the numbers can still
   trap the puzzle. The clearest case: an empty cell where NONE
   of the numbers 1-9 can legally be placed. Such a cell can
   never be filled, so the puzzle is unsolvable.

   Returns the position [row, col] of the first dead-end cell,
   or null if every empty cell still has at least one option.
   ------------------------------------------------------------ */
function findDeadEndCell(grid) {
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      if (grid[row][col] === 0) {
        // Count how many numbers could go in this empty cell.
        let options = 0;
        for (let num = 1; num <= 9; num++) {
          if (isValid(grid, row, col, num)) {
            options++;
          }
        }
        if (options === 0) {
          return [row, col]; // nothing fits here - dead end
        }
      }
    }
  }
  return null;
}

/* ------------------------------------------------------------
   Button actions
   ------------------------------------------------------------ */

// Solve: check the input first, then run the solver.
// If the puzzle can't be solved, explain exactly why and
// highlight the problem cells in red.
function handleSolve() {
  clearErrors();
  const grid = getBoard();

  // Step 1: check for duplicate numbers typed by the user.
  const duplicate = findDuplicates(grid);
  if (duplicate !== null) {
    showMessage(
      "This can't be solved because " + duplicate.reason + ".",
      "error",
    );
    markErrorCells(duplicate.cells);
    return;
  }

  // Step 2: check for an empty cell that nothing can fill.
  const deadEnd = findDeadEndCell(grid);
  if (deadEnd !== null) {
    showMessage(
      "This can't be solved because the empty cell at row " +
        (deadEnd[0] + 1) +
        ", column " +
        (deadEnd[1] + 1) +
        " has no possible number \u2014 every digit 1\u20139 already appears in its row, column or box.",
      "error",
    );
    markErrorCells([deadEnd]);
    return;
  }

  // Step 3: the input looks fine, so try to solve it.
  if (solveSudoku(grid)) {
    updateBoard(grid);
    showMessage("Solved!", "success");
  } else {
    // Rare case: no single cell is obviously stuck, but the
    // numbers still conflict with each other deeper in the
    // puzzle. The solver tried every possible combination.
    showMessage(
      "This can't be solved because the entered numbers conflict with each other \u2014 the solver tried every possible combination and none of them works.",
      "error",
    );
  }
}

// Clear: empty every cell on the board.
function handleClear() {
  clearErrors();
  document.getElementById("preview").hidden = true; // old image no longer applies
  const emptyGrid = [];
  for (let row = 0; row < 9; row++) {
    emptyGrid.push([0, 0, 0, 0, 0, 0, 0, 0, 0]);
  }
  updateBoard(emptyGrid);
}

// Load Sample Puzzle: put the predefined puzzle on the board.
function handleLoadSample() {
  clearErrors();
  updateBoard(SAMPLE_PUZZLE);
}

/* ------------------------------------------------------------
   IMAGE UPLOAD - reading a Sudoku puzzle from a picture

   How it works, step by step:
   1. The image is drawn onto an invisible <canvas> so we can
      read its pixels with JavaScript.
   2. We find the dark rectangle where the grid lives and crop
      the image down to just the grid.
   3. The grid is split into 81 equal cells (9 rows x 9 cols).
   4. Cells with almost no dark pixels are treated as empty.
   5. Cells that do contain "ink" are cleaned up (enlarged and
      turned into pure black-and-white) and handed to
      Tesseract.js, an OCR engine, which tells us which digit
      (1-9) is drawn in the cell.
   6. The finished 9x9 grid is written onto the board, ready
      for the user to check and press Solve.

   Works best with clear, straight-on images (screenshots or
   good photos). The user can fix any misread digit by hand.
   ------------------------------------------------------------ */

// How dark a pixel must be (0 = black, 255 = white) to count
// as "ink", relative to the average brightness of the area.
const INK_FACTOR = 0.65;

// Turn an image file into an <img> element we can draw.
function loadImageFile(file) {
  return new Promise(function (resolve, reject) {
    const image = new Image();
    image.onload = function () {
      resolve(image);
    };
    image.onerror = function () {
      reject(new Error("Could not open the image."));
    };
    image.src = URL.createObjectURL(file);
  });
}

// Draw the image on a canvas, shrinking very large photos to a
// sensible size so the pixel work stays fast.
function imageToCanvas(image) {
  const maxSize = 1000;
  const scale = Math.min(1, maxSize / Math.max(image.width, image.height));

  const canvas = document.createElement("canvas");
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);

  const context = canvas.getContext("2d");
  // White background, in case the image has transparency.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas;
}

// Brightness of one pixel (simple average of red, green, blue).
function pixelBrightness(data, index) {
  return (data[index] + data[index + 1] + data[index + 2]) / 3;
}

/* Find the rectangle that contains the grid.
   Idea: the grid lines and digits are the dark pixels in the
   picture, so the smallest box around all the dark pixels is
   (roughly) the puzzle itself. */
function findGridBounds(canvas) {
  const context = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const data = context.getImageData(0, 0, width, height).data;

  // 1. Work out the average brightness of the whole image,
  //    then call anything clearly darker than that "ink".
  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    total += pixelBrightness(data, i);
  }
  const inkThreshold = (total / (data.length / 4)) * INK_FACTOR;

  // 2. Count the dark pixels in every row and every column.
  const rowCounts = new Array(height).fill(0);
  const colCounts = new Array(width).fill(0);

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (pixelBrightness(data, (y * width + x) * 4) < inkThreshold) {
        rowCounts[y]++;
        colCounts[x]++;
      }
    }
  }

  // 3. The grid starts/ends where rows and columns begin to
  //    contain a noticeable amount of ink. A tiny minimum
  //    count ignores random specks of noise.
  const minRow = Math.max(3, width * 0.02);
  const minCol = Math.max(3, height * 0.02);

  let top = 0,
    bottom = height - 1,
    left = 0,
    right = width - 1;
  while (top < height && rowCounts[top] < minRow) top++;
  while (bottom > top && rowCounts[bottom] < minRow) bottom--;
  while (left < width && colCounts[left] < minCol) left++;
  while (right > left && colCounts[right] < minCol) right--;

  // If we found almost nothing, the image probably isn't a puzzle.
  if (right - left < 60 || bottom - top < 60) {
    return null;
  }

  return {
    left: left,
    top: top,
    width: right - left + 1,
    height: bottom - top + 1,
  };
}

/* Cut one cell out of the grid area, skipping a margin around
   the edges so the grid lines don't end up in the crop, and
   return it as a clean black-and-white 100x100 canvas. */
function extractCellCanvas(gridCanvas, bounds, row, col) {
  const cellWidth = bounds.width / 9;
  const cellHeight = bounds.height / 9;
  const margin = 0.16; // skip 16% on every side (the grid lines)

  const sx = bounds.left + col * cellWidth + cellWidth * margin;
  const sy = bounds.top + row * cellHeight + cellHeight * margin;
  const sw = cellWidth * (1 - margin * 2);
  const sh = cellHeight * (1 - margin * 2);

  // Enlarge the crop to 100x100 - OCR reads big digits better.
  const cell = document.createElement("canvas");
  cell.width = 100;
  cell.height = 100;
  const context = cell.getContext("2d");
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, 100, 100);
  context.drawImage(gridCanvas, sx, sy, sw, sh, 0, 0, 100, 100);

  // Convert to pure black-and-white using the cell's own
  // average brightness, which copes with photos where the
  // lighting is uneven.
  const imageData = context.getImageData(0, 0, 100, 100);
  const data = imageData.data;

  let total = 0;
  for (let i = 0; i < data.length; i += 4) {
    total += pixelBrightness(data, i);
  }
  const threshold = (total / (data.length / 4)) * INK_FACTOR;

  let inkPixels = 0;
  for (let i = 0; i < data.length; i += 4) {
    const dark = pixelBrightness(data, i) < threshold;
    const value = dark ? 0 : 255;
    if (dark) inkPixels++;
    data[i] = value; // red
    data[i + 1] = value; // green
    data[i + 2] = value; // blue
  }
  context.putImageData(imageData, 0, 0);

  // If under 1.5% of the cell is ink, there is no digit here.
  const isEmpty = inkPixels / (data.length / 4) < 0.015;

  return { canvas: cell, isEmpty: isEmpty };
}

/* Read the whole puzzle out of an image.
   Returns a 9x9 grid of numbers (0 = empty cell). */
async function extractGridFromImage(image) {
  const canvas = imageToCanvas(image);
  const bounds = findGridBounds(canvas);

  if (bounds === null) {
    throw new Error("no-grid");
  }

  // Cut out all 81 cells first, and remember which ones
  // actually contain a digit.
  const cells = [];
  for (let row = 0; row < 9; row++) {
    for (let col = 0; col < 9; col++) {
      cells.push(extractCellCanvas(canvas, bounds, row, col));
    }
  }

  const filledCount = cells.filter(function (c) {
    return !c.isEmpty;
  }).length;
  if (filledCount === 0) {
    throw new Error("no-grid");
  }

  // Start the OCR engine once, telling it we only ever expect
  // a single character, and only the digits 1-9.
  const worker = await Tesseract.createWorker("eng");
  await worker.setParameters({
    tessedit_char_whitelist: "123456789",
    tessedit_pageseg_mode: "10", // "treat the image as a single character"
  });

  const grid = [];
  let done = 0;

  try {
    for (let row = 0; row < 9; row++) {
      grid.push([]);
      for (let col = 0; col < 9; col++) {
        const cell = cells[row * 9 + col];

        if (cell.isEmpty) {
          grid[row].push(0); // blank cell - no OCR needed
          continue;
        }

        const result = await worker.recognize(cell.canvas);
        const digit = result.data.text.trim().charAt(0);
        grid[row].push(/^[1-9]$/.test(digit) ? Number(digit) : 0);

        done++;
        showMessage(
          "Reading digits from the image... " + done + " of " + filledCount,
          "info",
        );
      }
    }
  } finally {
    await worker.terminate(); // always shut the engine down
  }

  return grid;
}

// Runs when the user picks an image file.
async function handleImageUpload(event) {
  const file = event.target.files[0];
  event.target.value = ""; // allow picking the same file again later
  if (!file) {
    return;
  }

  clearErrors();

  // Tesseract.js loads from the internet; without it we cannot OCR.
  if (typeof Tesseract === "undefined") {
    showMessage(
      "The text-recognition library could not load. Please check your internet connection and reload the page.",
      "error",
    );
    return;
  }

  // Show a small preview so the user can compare image and board.
  const preview = document.getElementById("preview");
  preview.src = URL.createObjectURL(file);
  preview.hidden = false;

  // Disable the buttons while we work.
  const buttons = document.querySelectorAll("button");
  buttons.forEach(function (button) {
    button.disabled = true;
  });
  showMessage("Looking for the grid in the image...", "info");

  try {
    const image = await loadImageFile(file);
    const grid = await extractGridFromImage(image);
    updateBoard(grid);

    // Warn immediately if the OCR produced an illegal board,
    // reusing the same pinpointing as the Solve button.
    const duplicate = findDuplicates(grid);
    if (duplicate !== null) {
      showMessage(
        "Puzzle extracted, but please check it: " +
          duplicate.reason +
          ". A digit was probably misread - fix it, then press Solve.",
        "error",
      );
      markErrorCells(duplicate.cells);
    } else {
      showMessage(
        "Puzzle extracted! Please check the digits against the image, fix any mistakes, then press Solve.",
        "success",
      );
    }
  } catch (error) {
    if (error.message === "no-grid") {
      showMessage(
        "Could not find a Sudoku grid in that image. Try a clearer, straight-on picture where the grid fills most of the frame.",
        "error",
      );
    } else {
      showMessage(
        "Something went wrong while reading the image. Please try a different picture.",
        "error",
      );
    }
  } finally {
    buttons.forEach(function (button) {
      button.disabled = false;
    });
  }
}

/* ------------------------------------------------------------
   Setup: build the board and connect the buttons.
   ------------------------------------------------------------ */
createBoard();
document.getElementById("solve-btn").addEventListener("click", handleSolve);
document.getElementById("clear-btn").addEventListener("click", handleClear);
document
  .getElementById("sample-btn")
  .addEventListener("click", handleLoadSample);

// The visible button simply opens the hidden file picker.
document.getElementById("upload-btn").addEventListener("click", function () {
  document.getElementById("image-input").click();
});
document
  .getElementById("image-input")
  .addEventListener("change", handleImageUpload);
