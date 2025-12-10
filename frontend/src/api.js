import axios from "axios";

const API = axios.create({
    baseURL: "https://task-manager-back-nr00.onrender.com/api"
});
/*It’s a tool to talk to your backend API — 
send data, get data, update data, delete data — 
all over HTTP*/

export default API;
