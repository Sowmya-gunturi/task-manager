import { useState,useEffect,useCallback } from "react";
import { urlBase64ToUint8Array } from "../../utils";
import api from "../../api";
import "./Timer.css";
import {jwtDecode} from "jwt-decode";

const Timer = () => {
  //const [alarmTime, setAlarmTime] = useState("");
  //const [ringing, setRinging] = useState(false);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [tasks, setTasks] = useState([]);
  const [taskName, setTaskName] = useState("");
  const [taskDuration, setTaskDuration] = useState("");
  const [hourlyRunning, setHourlyRunning] = useState(false);
  
  const PUBLIC_VAPID_KEY = "BKrKaxo6hxc64Flzlr09gnhncvCsPOyBuQDJHS2d45vp-lCNCmA67sEsxGFTmqHpC5L0QsGSPN9R0pWFc08zCbQ";

useEffect(() => {
  async function initPush() {
    if (!("serviceWorker" in navigator)) return;

    const registration = await navigator.serviceWorker.register("/sw.js");
    console.log("SW registered", registration);

    const token = localStorage.getItem("token");
    if (!token) return;

    const decoded = jwtDecode(token);
    const userId = decoded.id;

    let subscription = await registration.pushManager.getSubscription();

    // ✅ Unsubscribe old subscription if it exists
    if (subscription) {
      await subscription.unsubscribe();
      console.log("Old subscription removed");
    }

    // ✅ Create new subscription for current user
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
    });

    // Convert keys for backend
    const convertedSub = {
      endpoint: subscription.endpoint,
      expirationTime: subscription.expirationTime,
      keys: {
        p256dh: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey("p256dh")))),
        auth: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey("auth")))),
      },
    };
await fetch("http://localhost:5000/subscribe", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "token": token // must be a string
  },
  body: JSON.stringify({ userId, subscription: convertedSub })
});

    // ✅ Send subscription to backend

 

    console.log("Subscribed to push for user:", userId);
  }

  initPush();
}, []);


 useEffect(() => {
  console.log("fetchUserData triggered");
  fetchUserData();
},[]);

  // Schedule push via backend
 /*= const schedulePushNotification = async (delayMs) => {
    const scheduleTime = Date.now() + delayMs;
    await fetch("http://localhost:5000/schedule", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: "Scheduled Alarm",
        body: "This will appear even if tab is closed",
        scheduleTime,
      }),
    });
    console.log("Scheduled push request sent to backend");
  };*/

  // When user sets the alarm
 /* const handleSetAlarm = () => {
    if (!alarmTime) return;

    const now = new Date();
    const [alarmHour, alarmMinute] = alarmTime.split(":").map(Number);

    // Calculate delay in milliseconds
    let delayMs =
      (alarmHour - now.getHours()) * 60 * 60 * 1000 +
      (alarmMinute - now.getMinutes()) * 60 * 1000 -
      now.getSeconds() * 1000;

    // If delay is negative, schedule for next day
    if (delayMs < 0) delayMs += 24 * 60 * 60 * 1000;

    // Set local ringing state (optional)
    setRinging(true);
    

    // Schedule push notification via backend
    schedulePushNotification(delayMs);
    alert(`Alarm scheduled for ${alarmTime}`);
  };*/

  const startHourlyReminder = async() => {
     
  const token = localStorage.getItem("token");
  
  if(!token){
    alert("Please login first");
    window.location.href = "/login";
    return;
  }

  try{

    const decoded = jwtDecode(token);
    const userId = decoded.id;
   
    console.log(hourlyRunning);
          setHourlyRunning(true);
    const res = await api.post("/user/start-hourly", {userId,endTime,startTime}, {headers: {token}});
  console.log("userId");
  
    if(res.data.success){
       console.log(hourlyRunning);
      console.log("Hourly reminder activated!");
    }else{
      console.log("Errrrr");
      alert(res.data.message || "Failed to start hourly reminder");
    }
  }catch(err){
    console.log(err);
    alert("Error starting hourly reminder");
  }
};

const stopHourlyReminder = async () => {
  const token = localStorage.getItem("token");
  if (!token) {
    alert("Please login first!");
    window.location.href = "/login";
    return;
  }

  try {
    const decoded = jwtDecode(token);
    const userId = decoded.id;

    const res = await api.post(
      "/user/stop-hourly",
      { userId },
      { headers: { token } }
    );
    
    if (res.data.success) {
      setHourlyRunning(false);
      //alert("Hourly reminders stopped.");
    } else {
      alert(res.data.message || "Failed to stop hourly reminder.");
    }
  } catch (err) {
    console.error(err);
    alert("Error stopping hourly reminder.");
  }
};

  /*const addTask = () => {
    if(!taskName || !taskDuration) return alert("Fill both fields");
    setTasks([...tasks, { name: taskName, duration: Number(taskDuration)}]);
    setTaskName("");
    setTaskDuration("");
  }*/

  const getWorkingHours = useCallback(() => {
    if (!startTime || !endTime) return 0;
    const [sh, sm] = startTime.split(":").map(Number);
    const [eh, em] = endTime.split(":").map(Number);

    let hours = eh - sh + (em - sm) / 60;
    if (hours < 0) hours += 24;
    return hours;
  }, [startTime, endTime]); 



  const getRemainingHours = useCallback(() => {
    if(!startTime || !endTime) return 0;

    const now = new Date();
    const currentDecimal = now.getHours() + now.getMinutes()/60;

    const [sh,sm] = startTime.split(":").map(Number);
    const [eh,em] = endTime.split(":").map(Number);

    const startDecimal = sh+sm/60;
    const endDecimal = eh+em/60;
    const totalHours = getWorkingHours();

    if(currentDecimal < startDecimal) {
      return totalHours;
    }

    if(currentDecimal >= startDecimal && currentDecimal <= endDecimal){
      return endDecimal - currentDecimal;
    }

    return 0;
  }, [startTime, endTime, getWorkingHours]);


  const totalTaskHours = tasks
  .filter(t => !t.completed) // only count tasks that are not completed
  .reduce((sum, t) => sum + t.duration, 0);



  /*useEffect(() => {
    if(!hourlyReminderSet) return;

      const interval = setInterval(() => {
      const workingHours = getWorkingHours();
      const now = new Date();
      const currentHour = now.getHours() + now.getMinutes() / 60;
      const [sh] = startTime.split(":").map(Number);

      const hoursPassed = currentHour - sh;
      const hoursLeft = workingHours - hoursPassed;

      if(hoursLeft>0){
        alert(`Reminder: You have ${hoursLeft.toFixed(1)} hours left. Stay focused!`);
      }
    }, 3600*1000);
    return () => clearInterval(interval);
  }, [hourlyReminderSet, startTime, endTime, getWorkingHours]);

*/


  //const PUBLIC_VAPID_KEY = "BKrKaxo6hxc64Flzlr09gnhncvCsPOyBuQDJHS2d45vp-lCNCmA67sEsxGFTmqHpC5L0QsGSPN9R0pWFc08zCbQ";
 // const PUBLIC_VAPID_KEY = "BKrKaxo6hxc64Flzlr09gnhncvCsPOyBuQDJHS2d45vp-lCNCmA67sEsxGFTmqHpC5L0QsGSPN9R0pWFc08zCbQ";
/*const subscribeUserToPush = async() => {
      const permission = await Notification.requestPermission();
      if(permission !== "granted") return console.log("Permission denied!");
  
      const reg = await navigator.serviceWorker.ready;
      

const token = localStorage.getItem("token");
  if (!token) {
    alert("Please login first!");
    window.location.href = "/login";
    return;
  }
  const decoded = jwtDecode(token);
  const userId = decoded.id;
      let subscription = await reg.pushManager.getSubscription();
      if(!subscription){
        subscription = await reg.pushManager.subscribe({
          userVisibleOnly: true,
          applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY)
        })
      }
      
      const convertedSub = {
  endpoint: subscription.endpoint,
  expirationTime: subscription.expirationTime,
  keys: {
    p256dh: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey("p256dh")))),
    auth: btoa(String.fromCharCode(...new Uint8Array(subscription.getKey("auth"))))
  }
};

// Send to backend
await fetch("http://localhost:5000/subscribe", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ userId, subscription: convertedSub })
});
  
      console.log("Subscribed to push:", subscription);
    }
*/
    const addTask = async() => {
      const token = localStorage.getItem("token");
      if(!token){
        alert("Please login first!");
        window.location.href = "/login";
        return;
      }

      const newTaskDuration = Number(taskDuration);
      const workingHours = getWorkingHours();

      if(totalTaskHours + newTaskDuration > workingHours){
        alert("Cannot add task. Total task hours exceed your working hours!");
        return;
      }

      try{
         const res = await api.post(
      "/user/add-task",
      { task: { name: taskName, duration: Number(taskDuration) } },
      { headers: { token } }
    );
    fetchUserData();
    setTaskName("");
    setTaskDuration("");
    const data = res.data;

    if (data.success) {
      alert("Task added!");
      return data.task;
    } else {
      alert(data.message);
    }
    

      }catch(err){
        console.log(err);
        alert("Something went wrong!")
      }
    }

    const saveTime = async() => {
      const token = localStorage.getItem("token");
      if(!token){
        alert("Please login first!");
        window.location.href = "/login";
        return;
      }
      try{

        const res = await api.post("/user/save-timer",{startTime,endTime},{headers:{token}});
        if(res.data.success){
          if(hourlyRunning){
            stopHourlyReminder();
          }
          alert("Time saved!");
        }else{
          alert(res.data.message);
          window.location.href="/login";
        }
      }catch(err){
        console.log(err);
        alert("Error saving time.");
      }
    };

    const fetchUserData = async() => {
      const token = localStorage.getItem("token");
      
        if(!token){
          window.location.href="/login";
          return;
        }
      

      try{
        const res = await api.post("/user/user-data",{},{headers:{token}});
        
        if(res.data.success){
          setStartTime(res.data.startTime || "");
          setEndTime(res.data.endTime || "");
          setTasks(res.data.tasks || []);
          setHourlyRunning(res.data.hourlyRunning);
         // console.log(tasks);
        }else{
          alert(res.data.message);
          window.location.href = "/login";
        }  
      }catch(err){
        alert(err.data.message);
        window.location.href="/login";
      }
    }

    const toggleCompleted = async(taskId, completedStatus) => {
      
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      try{
        
        const res = await api.post("/user/toggle-task", {taskId, completed: !completedStatus}, {headers: {token}});
        
        fetchUserData();
      }catch(err){
        console.log(err);
        alert("Error updating task!");
      }
    }

    const deleteTask = async(taskId) => {
      const token = localStorage.getItem("token");
      if (!token) {
         window.location.href = "/login";
          return;
      }

      try{
        const res = await api.post("/user/delete-task", {taskId},{headers: {token}});
        fetchUserData();
      }catch(err){
        console.log(err);
        alert("Error deleting task!");
      }
    }

    // Convert decimal hours to "X hrs Y mins"
    const formatHrsMins = (hours) => {
      const h = Math.floor(hours);
      const m = Math.round((hours - h) * 60);
      return `${h} hrs ${m} mins`;
    };

  return (
    <div className="timer-container">
      {/* Working Hours */}
      <div className="card">
        <h3>Working Hours</h3>
        <div className="inputs">
          <input
            type="time"
            value={startTime}
            onChange={(e) => setStartTime(e.target.value)}
          />
          <input
            type="time"
            value={endTime}
            onChange={(e) => setEndTime(e.target.value)}
          />
          <button className="gold-btn" onClick={saveTime}>
            Save Time
          </button>
        </div>
      </div>

      {/* Add Task */}
      <div className="card">
        <h3>Add Task</h3>
        <div className="inputs">
          <input
            type="text"
            placeholder="Task Name"
            value={taskName}
            onChange={(e) => setTaskName(e.target.value)}
          />
          <input
            type="text"
            placeholder="Task Duration (hrs)"
            value={taskDuration}
            onChange={(e) => setTaskDuration(e.target.value)}
          />
          <button className="gold-btn" onClick={addTask}>
            Add Task
          </button>
        </div>
      </div>

      {/* Task List */}
      <div className="card">
        <h3>Your Tasks</h3>
        {tasks.map((t) => (
          <p
            key={t._id}
            className={t.completed ? "completed" : ""}
          >
            {t.name} - {t.duration} hrs
            <span>
              <button onClick={() => toggleCompleted(t._id, t.completed)}>
                {t.completed ? "Undo" : "Complete"}
              </button>
              <button onClick={() => deleteTask(t._id)}>Delete</button>
            </span>
          </p>
        ))}
      </div>

      {/* Summary & Hourly */}
      <div className="card">
        <h3>Summary</h3>
        <p>Working Hours: {formatHrsMins(getWorkingHours())} </p>
        <p>Total Task Hours: {formatHrsMins(totalTaskHours)}</p>
        <p>Free Time: {formatHrsMins(getWorkingHours() - totalTaskHours)}</p>
        <p>Remaining Time: {formatHrsMins(getRemainingHours())}</p>
        {hourlyRunning ? (
          <button className="gold-btn" onClick={stopHourlyReminder}>
            Stop Hourly Reminders
          </button>
        ) : (
          <button className="gold-btn" onClick={startHourlyReminder}>
            Start Hourly Reminders
          </button>
        )}
      </div>
    </div>
  );
};

export default Timer;
