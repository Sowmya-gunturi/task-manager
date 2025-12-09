
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Register from "./components/Register/Register.js";
import Login from "./components/Login/Login.js";
import Home from "./components/Home/Home.js";
import Timer from "./components/Timer/Timer.js";
import './App.css';



function App() {

  
  

  return (
    <BrowserRouter> {/*component that enables routing in your React app.*/}
      <Routes> {/* Routes: wrapper that contains all Route components */}
        <Route path="/" element={<Register/>} />  {/* Route: when path is '/', show Register component */}
        <Route path="/login" element={<Login/>} /> {/* Route: when path is '/login', show Login component */}
        <Route path="/home" element={<Home/> } />
        <Route path="/main-page" element={<Timer/> } /> {/* Route: when path is '/home', show Home component */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;
