import { useEffect, useState, type SubmitEvent } from "react"
import {POSTRequestHandler} from "./api"
export default function SignUpScreen(){
  const [loading,setLoading]=useState(false)
  const [err,setErr]=useState("")
    useEffect(()=>{
            document.title="Sign Up"
        },[])
         async function handleSubmit(e:SubmitEvent<HTMLFormElement>) {
            e.preventDefault();
            setLoading(true);
            setErr("")
            const formdata=new FormData(e.currentTarget)
            const result=await POSTRequestHandler("/auth/signup",{
              email:formdata.get("email"),
              password:formdata.get("password"),
              name:formdata.get("name")
            })
            if(Array.isArray(result)){
              const [status,data]=result
              if(status==201){
                console.log(data);
              }
              if(status==409){
                setErr("Email already registered!")
              }
               setLoading(false)
              return
            }
            setLoading(false)
            setErr(result)
          }
    return <>
        <div id="content" className="long-content">
        <div id="heading">
          <h2>Welcome To Notes</h2>
          <p>Sign Up and begin you journey with Notes</p>
        </div>
        <form className="form-container" onSubmit={handleSubmit}>
            <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              className="form-control"
              name="name"
              placeholder="Enter your name"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              className="form-control"
              name="email"
              placeholder="you@example.com"
              type="email"
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              className="form-control"
              name="password"
              placeholder="Enter your password"
                type="password"
                required
            />
          </div>
          {err && <p id="err">{err}</p>}
          <button className="form-control" type="submit">{loading?"Signing You Up...":"SignUp"}</button>
        </form>
      </div>
    </>
}