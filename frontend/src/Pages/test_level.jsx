import "../css/test_level.css"
import Maze from "./Maze.jsx"
import { useParams } from "react-router-dom"
import {api} from "../api.js"

import {useState, useEffect} from "react"

export default function test_level(){
    const { id } = useParams()
    const [level, setLevel] = useState(null)

    useEffect(()=>{
        api.getLevel(id)
            .then(setLevel)
    }, [id])

    const grid = [
        [16, 4, 2, 8, 0],
        [0, 1, 0, 0, 4],
        [2, 8, 4, 0, 1],
        [0, 4, 1, 0, 4],
        [0, 1, 2, 8, 33]
    ];

    const grid2 = [
        [2, 8, 4, 0, 2, 8],
        [0, 0, 1, 0, 4, 0],
        [2, 10, 30, 12, 1, 4],
        [4, 0, 3, 43, 8, 1],
        [1, 0, 0, 0, 0, 4],
        [0, 2, 10, 8, 0, 1]
    ]

    const grid3 = [
        [0, 0, 6, 8, 0, 4],
        [4, 0, 5, 0, 0, 1],
        [1, 0, 1, 0, 2, 44],
        [16, 0, 2, 12, 0, 1],
        [6, 8, 0, 1, 0, 0],
        [1, 2, 8, 2, 10, 8]
    ]

    if (!level) return (<></>)

    return (
        <>
            <Maze grid={level.layout} rows={level.num_rows} columns={level.num_cols}/>
        </>
    )
}

