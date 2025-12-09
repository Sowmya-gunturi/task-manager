import express from "express"
import {loginUser, registerUser} from "../controllers/userController.js"
import authMiddleware from "../middleware/auth.js";
import {saveTimer,addTask,userData,toggleTask,deleteTask,startHourly,stopHourly } from "../controllers/userDataController.js"

const userRouter = express.Router()
//express() - Handles requests, routes, middleware, and listens on a port.
//express.Router - is a sub-module of Express — a mini-app used to group related routes.
userRouter.post("/register", registerUser);
userRouter.post("/login",loginUser);
userRouter.post("/save-timer",authMiddleware,saveTimer);
userRouter.post("/add-task",authMiddleware,addTask);
userRouter.post("/user-data",authMiddleware,userData);
userRouter.post("/toggle-task", authMiddleware,toggleTask);
userRouter.post("/delete-task", authMiddleware,deleteTask);
userRouter.post("/start-hourly",authMiddleware,startHourly);
userRouter.post("/stop-hourly",authMiddleware,stopHourly);
export default userRouter;

