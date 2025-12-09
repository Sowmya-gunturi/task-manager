import mongoose from "mongoose"

const taskSchema = new mongoose.Schema({
    name: String,
    duration: Number,
    completed: {type: Boolean, default: false}
});
const subscriptionSchema = new mongoose.Schema({
  endpoint: { type: String, required: true },
  keys: {
    p256dh: { type: String, required: true },
    auth: { type: String, required: true }
  }
}, { _id: false });

const userSchema = new mongoose.Schema({
    name:{type:String, required:true},
    email:{type:String, required:true, unique:true},
    password:{type:String, required:true},
    startTime: {type:String, default: ""},
    endTime: {type:String, default: ""},
    tasks: [taskSchema],
    subscriptions : [subscriptionSchema],
    hourlyRunning : {type:Boolean, default:false},
    hourlyEndTime: {type: String, default: ""},
     firstNotificationSent: { type: Boolean, default: false }
});


const userModel = mongoose.models.user || mongoose.model("user",userSchema);
export default userModel;