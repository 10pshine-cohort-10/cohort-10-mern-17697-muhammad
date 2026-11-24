import AuthScreen from "./authScreen";
import { Routes,Route,useNavigate} from "react-router-dom";
import HomeScreen from "./homeScreen";
import { useEffect, useState } from "react";
import { GETRequestHandler } from "./api";

export default function App(){
  const navigate=useNavigate()
  const [err,setErr]=useState("")
  useEffect(()=>{(async()=>{
    const result=await GETRequestHandler("/auth/me","include")
    if(Array.isArray(result)){
      const [status,_]=result
      if(status==200){
        navigate("/home",{replace:true})
      }
      else navigate("/auth",{replace:true})
      return
    }
    setErr(result)
  })();},[])
  return (
   <>
    <Routes>
      <Route path="/auth" element={<AuthScreen/>}/>
      <Route path="/home" element={<HomeScreen/>}/>
    </Routes>
   {err && <p style={{color:"red",textAlign:"center"}}>{err}</p>}
   </>
  )
}