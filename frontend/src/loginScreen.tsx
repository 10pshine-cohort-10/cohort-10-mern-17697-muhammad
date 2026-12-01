import { useEffect, useState, type SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { POSTRequestHandler, type LoginPayload } from "./api";
import "./loginScreen.css";

export default function LoginScreen() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState("");
  useEffect(() => {
    document.title = "Login";
  }, []);
  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setErr("");
    const formdata = new FormData(e.currentTarget);
    const result = await POSTRequestHandler<LoginPayload>(
      "/auth/login",
      {
        email: String(formdata.get("email") ?? ""),
        password: String(formdata.get("password") ?? ""),
      },
      "include",
    );
    if (Array.isArray(result)) {
      const [status, _] = result;
      if (status == 200) {
        navigate("/home", { replace: true });
      }
      if (status == 401) {
        setErr("Invalid Credentials");
      }
      setLoading(false);
      return;
    }
    setLoading(false);
    setErr(result);
  }
  return (
    <>
      <div id="content" className="long-content">
        <div id="heading">
          <h2>Welcome Back</h2>
          <p>Login to pick up where you left off</p>
        </div>
        <form className="form-container" onSubmit={handleSubmit}>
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
          <button className="form-control" type="submit">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </>
  );
}
