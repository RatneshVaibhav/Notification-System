import express from 'express';
import dotenv from 'dotenv'
import connectDB from './config/db.js';
import notifyRouter from './routes/notify.route.js';
// import { emailWorker,smsWorker } from './workers/notification.worker.js';
import './workers/notification.worker.js'

dotenv.config()
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// app.get('/', (req, res) => {
//     res.json({ status: 'ok', message: 'Notification System API' });
// });

app.use('/api', notifyRouter)

// Start server and connect to DB
const startServer = async () => {
    try {
        await connectDB(); // Connect to MongoDB first
        app.listen(PORT, () => {
            console.log(`Server listening on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('Failed to start server:', err.message);
        process.exit(1);
    }
};

startServer();

export default app;