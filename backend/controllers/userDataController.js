import express from "express";
import userModel from "../models/userModel.js";
import cron from "node-cron";

import webpush from "web-push";

export const saveTimer = async(req,res) => {
    const {userId, startTime, endTime} = req.body;

    try{
        await userModel.findByIdAndUpdate(
            userId,
            {startTime, endTime},
            {new: true}
        );
        res.json({success: true, message: "Time saved!"});
    } catch(err){
        console.log(err);
        res.json({success: false});
    }
}

export const addTask = async(req,res) => {
    const {userId, task} = req.body;
    try{
        await userModel.findByIdAndUpdate(
            userId,
            {$push:{tasks:task}}
        );
        console.log(task);
        res.json({success:true, message: "Task added"});
    }catch(err){
        console.log(err);
        res.json({success: false});
    }
}

export const userData = async(req,res) => {
    const {userId} = req.body;
    try{
        const user = await userModel.findById(userId);
        res.json({success:true,
            name:user.name,
            startTime: user.startTime,
            endTime: user.endTime,
            tasks: user.tasks,
            hourlyRunning: user.hourlyRunning
        })
    }catch(err){
        console.log(err);
        res.json({success:false});
    }
}

export const toggleTask = async(req,res) => {
    
    const {userId,taskId, completed} = req.body;
    console.log(userId+" userid");
    try{
        
        const user = await userModel.findById(userId);
        if(!user) return res.json({success: false, message: "Task not found"});
        
        const task = user.tasks.id(taskId); // Mongoose subdocument
        
        if (!task) return res.json({ success: false, message: "Task not found" });
        console.log("hhh"+task.name);
        task.completed = completed;
        await user.save();
        
        res.json({success: true, message: "Task updated!"});
    }catch(err){
        console.log(err);
        res.json({success: false, message: "Failed to update task."});
    }
}

export const deleteTask = async(req,res) => {
    const {userId, taskId} = req.body;

    try{
        const user = await userModel.findById(userId);
        if(!user) return res.json({success: false, message: "User not found"});

        user.tasks = user.tasks.filter(task => task._id.toString() !== taskId);
        await user.save();

        res.json({success:true, message: "Task deleted"});
    }catch(err){
        console.log(err);
        res.json({success: false, message: "Error deleting task"});

    }
};

let hourlyTasks = {};

// Helper function to send notifications
const sendNotification = async (user, payload) => {
  if (!user.subscriptions || !Array.isArray(user.subscriptions)) return;
  for (let i = user.subscriptions.length - 1; i >= 0; i--) {
    try {
      await webpush.sendNotification(user.subscriptions[i], payload);
    } catch (err) {
      console.error("Failed to send notification, removing subscription:", err);
      user.subscriptions.splice(i, 1); // Remove invalid subscription
    }
  }
  await user.save();
};export const startHourly = async (req, res) => {
  const { userId, startTime, endTime } = req.body;

  if (!userId || !startTime || !endTime) {
    return res.status(400).json({ message: "startTime and endTime required" });
  }

  const user = await userModel.findById(userId);
  if (!user) return res.status(404).json({ message: "User not found" });

  // Initialize user state
  user.hourlyRunning = true;
  user.startTime = startTime;
  user.endTime = endTime;
  if (user.firstNotificationSent === undefined) user.firstNotificationSent = false;
  await user.save();

  // Stop existing cron if running
  if (hourlyTasks[userId]) {
    hourlyTasks[userId].stop();
    delete hourlyTasks[userId];
  }

  const now = new Date();
  const [sh, sm] = startTime.split(":").map(Number);
  const [eh, em] = endTime.split(":").map(Number);

  const startDateTime = new Date();
  startDateTime.setHours(sh, sm, 0, 0);

  const endDateTime = new Date();
  endDateTime.setHours(eh, em, 0, 0);

  // Condition 1: End time already passed
  if (now >= endDateTime) {
    const payload = JSON.stringify({
      title: "Session Over",
      body: "Your session already ended."
    });
    await sendNotification(user, payload);
    user.hourlyRunning = false;
    await user.save();
    return res.json({ success: true, message: "Session already ended" });
  }

  // Function to send first notification
  const sendFirstNotification = async (message) => {
    const payload = JSON.stringify({ title: "Session Started", body: message });
    await sendNotification(user, payload);
    user.firstNotificationSent = true;
    await user.save();
  };

  // Condition 2: Start time in future
  if (now < startDateTime) {
    const delay = startDateTime - now; // milliseconds
    setTimeout(async () => {
      await sendFirstNotification("Your session started. Please study.");
    }, delay);
  } else if (now >= startDateTime && now < endDateTime) {
    // Condition 3: Start time passed but session not ended
    await sendFirstNotification("Session already started. Start now!");
  }

  // Cron job every 2 minutes for hourly reminders & end-time check
  hourlyTasks[userId] = cron.schedule("*/2 * * * *", async () => {
    try {
      const user = await userModel.findById(userId);
      if (!user) return;

      const now = new Date();

      // End-time check
      if (now >= endDateTime) {
        const completedTasks = user.tasks?.filter(t => t.completed) || [];
        const totalTasks = user.tasks?.length || 0;

        const payload = JSON.stringify({
          title: "Session Ended",
          body: completedTasks.length === totalTasks
            ? "You have done very well!"
            : "Sometimes it happens. Do it tomorrow!"
        });

        await sendNotification(user, payload);
        user.hourlyRunning = false;
        user.firstNotificationSent = false;
        await user.save();

        hourlyTasks[userId].stop();
        delete hourlyTasks[userId];
        return;
      }

      // Hourly reminders (only after first notification)
      if (user.firstNotificationSent && now > startDateTime && now < endDateTime) {
        const hoursLeft = ((endDateTime - now) / 3600000).toFixed(1);
        const pendingTasks =
          user.tasks?.filter(t => !t.completed).map(t => t.name).join(", ") || "No tasks left 🎉";

        const payload = JSON.stringify({
          title: "Hourly Reminder",
          body: `Time left: ${hoursLeft} hours.\nPending tasks: ${pendingTasks}`
        });

        await sendNotification(user, payload);
      }
    } catch (err) {
      console.error("Cron error:", err);
    }
  });

  res.json({ success: true, message: "Hourly started" });
};

// Stop hourly reminder
export const stopHourly = async (req, res) => {
  const { userId } = req.body;
  try {
    if (hourlyTasks[userId]) {
      hourlyTasks[userId].stop();
      delete hourlyTasks[userId];
    }

    await userModel.findByIdAndUpdate(userId, { hourlyRunning: false });
    res.json({ success: true, message: "Stopped" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server Error" });
  }
};
