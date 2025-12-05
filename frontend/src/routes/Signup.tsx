import { Link, useNavigate } from "react-router-dom";
import { AuthButton, AuthInputBox } from "../components/InputsFields";
import { useEffect, useState } from "react";
import axios from "axios";

const Signup = () => {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const navigate = useNavigate();

  const handleCreate = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/user/signup",
        {
          fullName,
          email,
          password,
          phoneNumber,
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
            <h1 className="text-white text-2xl">Create Account</h1>
          </div>
          <div className="mb-10">
            <p className="text-[#8d8d95]">Start managing your invoices today</p>
          </div>
          <div className="w-full space-y-5 mb-3">
            <AuthInputBox
              title="Full Name"
              placeholder="Enter your Full Name"
              onChange={(e) => setFullName(e.target.value)}
            />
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
            <AuthInputBox
              type="text"
              title="Phone Number"
              placeholder="Enter your Number"
              onChange={(e) => setPhoneNumber(e.target.value)}
            />
            <AuthButton title="Create Account" onClick={handleCreate} />
          </div>
          <div>
            <span className="text-white">
              Already have an account?{" "}
              <Link
                to={"/signin"}
                className="hover:underline text-[#776ed2] font-medium"
              >
                Sign in
              </Link>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
