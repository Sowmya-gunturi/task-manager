import express from "express"
import cors from "cors"
import {connectDB} from "./config/db.js"
import userRouter from "./routes/userRouter.js"
import dotenv from "dotenv";
import webpush from "web-push";
import userModel from "./models/userModel.js"; // correct path to your model


dotenv.config();
const app = express(); //Creates Express Application

//app.use() - A method to attach middleware or routers to your app.
app.use(express.json()) // express.json() is middleware - parses incoming request bodies in JSON format.
app.use(cors()) //Allow requests from any origin to access my server - specially to connect frontend and backend as both run on different ports
app.use('/api/user',userRouter)
connectDB()

const PUBLIC_VAPID_KEY = "BKrKaxo6hxc64Flzlr09gnhncvCsPOyBuQDJHS2d45vp-lCNCmA67sEsxGFTmqHpC5L0QsGSPN9R0pWFc08zCbQ";
const PRIVATE_VAPID_KEY = "ZscMh_eqwPwr58hc28Xp5Foq0tLbEy6VmWtESx34ayY"

webpush.setVapidDetails(
    "mailto:mythilidurga772@gmail.com",
    PUBLIC_VAPID_KEY,
    PRIVATE_VAPID_KEY
)

let subscriptions = [];

app.post("/schedule", (req, res) => {
  const { title, body, scheduleTime } = req.body;
  const delay = scheduleTime - Date.now();

  if (delay <= 0) return res.status(400).json({ error: "Invalid time" });

  setTimeout(() => {
    const payload = JSON.stringify({ title, body });
    subscriptions.forEach(sub => {
      webpush.sendNotification(sub, payload).catch(err => console.error(err));
    });
    console.log("Scheduled push sent:", title);
  }, delay);

  res.status(200).json({ message: "Push scheduled" });
});
app.post("/subscribe", async (req, res) => {
  const { userId, subscription } = req.body;

  if (!subscription || !subscription.endpoint) {
    return res.status(400).json({ error: "Invalid Subscription" });
  }

  try {
    const user = await userModel.findById(userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // ✅ Replace all previous subscriptions with the new one
    user.subscriptions = [subscription];
    await user.save();

    console.log("Subscription saved for user:", userId);
    res.status(200).json({ message: "Subscription saved" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server Error" });
  }
});


//app.listen(port, callback) - starts the server and listens for incoming requests on a given port.
app.listen(5000, () => {
    console.log("Server running on port 5000");
})

/*
Public Key:


Private Key:
  
*/
