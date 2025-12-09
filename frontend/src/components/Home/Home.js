import React, { useEffect, useState } from "react";
import "./Home.css";
import api from "../../api";
import {jwtDecode} from "jwt-decode";
function Home() {
  const [name,setName] = useState("");
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("Please login first!");
      window.location.href = "/login";
    }
    fetchUserData();
  }, []);

  const fetchUserData = async() => {
    const token = localStorage.getItem("token");
    if(!token){
      window.location.href="/login";
      return;
    }

    try{
      const res = await api.post("/user/user-data",{},{headers:{token}});
      if(res.data.success){
        setName(res.data.name || "");
      }else{
        alert(res.data.message);
        window.location.href="/login";
      }
    }catch(err){
      window.location.href="/login";
    }
  }

const handleLogout = async (req,res) => {
    console.log("Logout clicked");

    const token = localStorage.getItem("token");

    try {
      if (token) {
        const decoded = jwtDecode(token);
        console.log("Sending stop-hourly request for userId:", decoded.id);

        // Wait for backend to stop hourly reminders
       const res = await api.post(
  "/user/stop-hourly",
  { userId: decoded.id },
  { headers: { token } } // pass the JWT token
);

        console.log("Stop-hourly response from backend:", res.data);
      }
    } catch (err) {
      console.error("Failed to stop hourly reminders:", err);
    } finally {
      // Clear token and redirect only after request completes
      localStorage.removeItem("token");
      console.log("Token removed, redirecting to login...");
      window.location.href = "/login";
    }
  };



  const TimerPage = () => {
    window.location.href = "/main-page";
  };

 

  return (
    <div className="home-container">
      <div className="home-card">
        <h1>Welcome {name} 🎉</h1>
        <div className="home-buttons">
          <button className="gold-btn" onClick={TimerPage}>Get Started</button>
          <button className="white-btn" onClick={handleLogout}>Logout</button>

        </div>
      </div>
    </div>
  );
}

export default Home;
