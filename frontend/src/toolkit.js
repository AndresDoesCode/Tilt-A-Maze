// <----------------------Apply Move---------------------->
const isNorthWall = (i) => (i & 1) !== 0
const isSouthWall = (i) => (i & 4) !== 0

const isEastWall = (i) => (i & 2) !== 0
const isWestWall = (i) => (i & 8) !== 0


function moveBall(grid, r, c, dir) {
    const ROW = grid.length
    const COL = grid[0].length

    while (true) {
        if (dir === 'N') {
            if (r <= 0 || isNorthWall(grid[r][c])) break
            r--
        } else if (dir === 'E') {
            if (c >= COL - 1 || isEastWall(grid[r][c])) break
            c++
        } else if (dir === 'S') {
            if (r >= ROW - 1 || isSouthWall(grid[r][c])) break
            r++
        } else if (dir === 'W') {
            if (c <= 0 || isWestWall(grid[r][c])) break
            c--
        } else {
            break
        }
    }

    return [r, c]
}

function swapBall(grid, r1, c1, r2, c2){
    // First Index
    grid[r1][c1] = grid[r1][c1] & ~16       // Remove Ball

    // Second Index
    grid[r2][c2] = grid[r2][c2] | 16        // Add Ball
    grid[r2][c2] = grid[r2][c2] & ~32       // Remove Goal Bit
}

/** 
 * @params grid: 2D Array
 * @params dir: char
 * Restrictions:
 *   Exactly 1 ball (5th bit) will be present at all times
 *   Non-empty grid
 *   Uniform number of columns per row
*/
export function applyMove(grid, dir){
    //Gaurd against faulty dir
    const valid = ['N', 'E', 'S', 'W']
    if (!valid.includes(dir)){return grid}

    //Gaurd Against empty grids
    if (grid.length === 0){return grid}

    const ROW = grid.length;
    const COL = grid[0].length;
    let r1, c1

    // Find the ball and store it in (r1 c1)
    b:for(let r = 0; r < ROW; r++){
        for(let c = 0; c < COL; c++){
            if ((grid[r][c] & 16) !== 0){
                r1 = r;
                c1 = c;
                break b;
            }
        }
    }

    // Move the ball
    const [r2, c2] = moveBall(grid, r1, c1, dir)
    if (r2 === r1 && c2 === c1) return grid

    /**
     * Note: React re-renders based on refrences, not content values.
     * In order to trigger a re-render, we must create a whole new refrence,
     * or copy in this case
    */
    const next = grid.map(row => [...row])
    swapBall(next, r1, c1, r2, c2) // Swap the ball
    return next
}