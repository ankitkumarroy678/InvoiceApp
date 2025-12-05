import { Link, useNavigate } from "react-router-dom";
import { AuthButton, AuthInputBox } from "../components/InputsFields";
import { useState } from "react";
import axios from "axios";

const Signin = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleCreate = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/user/signin",
        {
          email,
          password,
        }
      );
      const token = response.data.token;
      localStorage.setItem("token", token);
      navigate("/");
    } catch (error) {
      console.log(error);
    }
  };
  return (
    <div className="bg-[#0d0d0d] flex justify-center items-center h-screen">
      <div className="bg-[#18181b] rounded-xl  w-96 ">
        <div className="flex flex-col justify-center items-center p-5">
          <div className="mx-auto mb-4 mt-3 w-12 h-12 bg-[#7367f0] rounded-xl flex items-center justify-center shadow-lg shadow-primary/30 glow-effect">
            <span className="text-white text-xl">📄</span>
          </div>
          <div className="mb-1">
            <h1 className="text-white text-2xl">Welcome Back</h1>
          </div>
          <div className="mb-10">
            <p className="text-[#8d8d95]">Sign in to your Invoice Account</p>
          </div>
          <div className="w-full space-y-5 mb-3">
            <AuthInputBox
              title="Email"
              placeholder="Enter your Email"
              onChange={(e) => setEmail(e.target.value)}
            />
            <AuthInputBox
              type="password"
              title="Password"
              placeholder="Enter your password"
              onChange={(e) => setPassword(e.target.value)}
            />
            <AuthButton title="Create Account" onClick={handleCreate} />
          </div>
          <div>
            <span className="text-white">
              Don't have an account?{" "}
              <Link
                to={"/signup"}
                className="hover:underline text-[#776ed2] font-medium"
              >
                Sign Up
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signin;
