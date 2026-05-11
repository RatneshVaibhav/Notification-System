import { Router } from "express";
import { createNotification } from "../controllers/notify.controller.js";
const notifyRouter= Router()

notifyRouter.post('/notify', createNotification)
export default notifyRouter