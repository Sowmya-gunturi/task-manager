import axios from "axios";

const API = axios.create({
    baseURL: "http://localhost:5000/api"
});
/*It’s a tool to talk to your backend API — 
send data, get data, update data, delete data — 
all over HTTP*/

export default API;
