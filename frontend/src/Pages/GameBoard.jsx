import "../css/GameBoard.css"
import Maze from "./Maze.jsx"
import { useParams } from "react-router-dom"
import {api} from "../api.js"
import {useState, useEffect} from "react"
import {applyMove} from "../toolkit.js"

const KEYMAP = {
    ArrowUp: "N",    KeyW: "N",
    ArrowRight: "E", KeyD: "E",
    ArrowDown: "S",  KeyS: "S",
    ArrowLeft: "W",  KeyA: "W",
}

export default function GameBoard(){
    const { id } = useParams()
    const [level, setLevel] = useState(null)
    const [grid, setGrid] = useState(null)

    // Load the level
    useEffect(() => {
        api.getLevel(id)
            .then(data => {
                setLevel(data)
                setGrid(data.layout)
            })
    }, [id])

    // Set the key Listeners
    useEffect(() => {
        function onKeyDown(e) {
            const dir = KEYMAP[e.code]
            if (!dir) return          // ignore every other key
            e.preventDefault()        // stops arrow keys from scrolling the page
            // setGrid(prev => prev && applyMove(prev, dir))
        }

        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [])

    if (!grid) return (<></>)

    return (
        <>
            <Maze grid={grid} rows={level.num_rows} columns={level.num_cols}/>
        </>
    )
}

// const grid = [
//     [16, 4, 2, 8, 0],
//     [0, 1, 0, 0, 4],
//     [2, 8, 4, 0, 1],
//     [0, 4, 1, 0, 4],
//     [0, 1, 2, 8, 33]
// ];

// const grid2 = [
//     [2, 8, 4, 0, 2, 8],
//     [0, 0, 1, 0, 4, 0],
//     [2, 10, 30, 12, 1, 4],
//     [4, 0, 3, 43, 8, 1],
//     [1, 0, 0, 0, 0, 4],
//     [0, 2, 10, 8, 0, 1]
// ]

// const grid3 = [
//     [0, 0, 6, 8, 0, 4],
//     [4, 0, 5, 0, 0, 1],
//     [1, 0, 1, 0, 2, 44],
//     [16, 0, 2, 12, 0, 1],
//     [6, 8, 0, 1, 0, 0],
//     [1, 2, 8, 2, 10, 8]
// ]
