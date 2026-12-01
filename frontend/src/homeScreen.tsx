import { useEffect } from "react"

export default function HomeScreen(){
    useEffect(()=>{
        document.title="Home"
    },[])
    return <>
    <h1>Home</h1>
    </>
}