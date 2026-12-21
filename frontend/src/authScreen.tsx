import "./styles/authScreen.css";
import "./components/Aurora";
import GradientText from "./components/GradientText";
import Aurora from "./components/Aurora";
import { useState } from "react";
import LoginScreen from "./loginScreen";
import SignUpScreen from "./signupScreen";
export default function AuthScreen() {
  const [active, setActive] = useState<"login" | "signup">("login");
  return (
    <>
      <div className="grid-container">
        <div id="left-column">
          <div id="aurora-bg">
            <Aurora
              colorStops={["#ff8a5c", "#ff5c8a"]}
              amplitude={1}
              blend={0.5}
              height={0.45}
              speed={1}
              glow={0.6}
            />
            <img src="icon.png" id="hero-icon" height={100} width={100} />
          </div>
          <div id="aurora-text">
            <p style={{ color: "#f1f7ec", margin:0}}>Notes that</p>
            <GradientText
              colors={["#18b3d0", "#ff9b54"]}
              animationSpeed={4}
              variant="linear"
              glow={0}
            >
              keep up with you.
            </GradientText>
            <p
              style={{
                fontSize: "1rem",
                color: "#f1f7ec",
                paddingTop: "5px",
              }}
            >
              Capture ideas on the go.
            </p>
          </div>
        </div>
        <div id="right-column">
          <div className="toggle">
            <button onClick={() => setActive("login")}>Log in</button>
            <button onClick={() => setActive("signup")}>Sign up</button>
            <div className={`slider ${active}`} />
          </div>
          {active=="login" && <LoginScreen/>}
          {active=="signup" && <SignUpScreen/>}
        </div>
      </div>
    </>
  );
}
