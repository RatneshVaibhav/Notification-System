import { Queue } from "bullmq";
import { redisConnection } from "../config/redis.js";

import Notification from "../models/notification.model.js";

export async function createNotification(req, res) {
  const { userId, title, message, type, emailId, phone, socketId } = req.body;

  if(!emailId && !socketId && !phone){
    return res.status(400).json({
      message: "Any one notification channel required"
    })
  }

  if (!userId || !title || !message || !type ) {
    return res
      .status(400)
      .json({ message: "All notification fields required" });
  }

  // if(emailId!= null && phone!=null && socketId!=null){
  //   channels= ['email','socket','sms']
  // }else if(emailId)

  const notification = await Notification.create({
    userId,
    emailId,
    phone,
    socketId,
    title,
    message,
    type,
    // link,
    channels: ["socket", "email", "sms"],
  });

  // Producer logic
  try {
    const notificationQueue = new Queue("notificationQueue", {
      connection: redisConnection,
    });

    await notificationQueue.add("sendNotification", {
      userId,
      emailId,
      phone,
      socketId,
      title,
      message,
      type,
      // link,
      // channels: ["socket", "email"],
    });

    res.status(202).json({ status: "job queued" });
  } catch (err) {
    console.error("Producer error:", err);
    res.status(500).json({ error: "Failed to enqueue job" });
  }
}
