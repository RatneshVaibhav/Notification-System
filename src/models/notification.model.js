import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, required: true },
    emailId: { type: String },
    phone: { type: BigInt },
    socketId: { type: String },
    title: { type: String, required: true },
    message: { type: String, required: true },
    type: { type: String, required: true },
    // link: { type: String, required: true },
    channels: [],
  },
  { timestamps: true }
);

const Notification = mongoose.model("Notifications", notificationSchema);

export default Notification;
