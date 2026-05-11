import { Worker } from "bullmq";
import nodemailer from "nodemailer";
import { redisConnection } from "../config/redis.js";
import twilio from "twilio";
import axios from "axios";

const emailWorker= new Worker('notificationQueue',
    async(job)=> {
        const transporter= nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.SENDER_GMAIL,
                pass: process.env.GOOGLE_APP_PASSWORD
            },
        })

        const mailOptions= {
            from: {
                name: 'bheesma',
                address: process.env.SENDER_GMAIL
            },
            to: job.data.emailId,
            subject: job.data.title,
            text: job.data.message,
            // attchments: [{}]
        }

        const sendMail= async(transporter, mailOptions)=> {
            try{
                await transporter.sendMail(mailOptions)
                console.log('Email sent successfully to:', mailOptions.to)
            }catch(err){
                console.error('Email send error:', err)
                throw err
            }
        }

        await sendMail(transporter, mailOptions)
      },
      { connection: redisConnection }
)

//         const client= twilio(process.env.TWILIO_ACCOUNT_SID,process.env.TWILIO_AUTH_TOKEN)

//         async function createMessage() {
//             try{
//                 const message= await client.messages.create({
//                 body: job.data.message,
//                 from: process.env.TWILIO_PHONE_NUMBER,
//                 to: job.data.phone
//             })
//             console.log('Message sent successfully!')
//             console.log(message.body)
//             }catch(err){
//                 console.error('Error in sending message: ',err)
//             }
//         }

//         createMessage()
//     },
//     { connection: redisConnection }
// )

// export const smsWorker= new Worker('notificationQueue',
//     async(job)=> {
//         try {
//             // Check if phone number exists
//             if (!job.data.phone) {
//                 console.warn('SMS job missing phone number:', job.data);
//                 return;
//             }

//             const client= twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN)

//             const message= await client.messages.create({
//                 body: job.data.message,
//                 from: process.env.TWILIO_PHONE_NUMBER,
//                 to: job.data.phone
//             })

//             console.log('SMS sent successfully!')
//             console.log('Message SID:', message.sid)
//             console.log('To:', message.to)
//         } catch(err){
//             console.error('Error in sending SMS:', err)
//             throw err
//         }
//     },
//     { connection: redisConnection }
// )


// const whatsAppWorker = new Worker(
//   "notificationQueue",
//   async (job) => {
//     try {
//       if (!process.env.WHATSAPP_ACCESS_TOKEN || !process.env.WHATSAPP_PHONE_NUMBER_ID) {
//         console.error('WhatsApp config missing in .env (WHATSAPP_ACCESS_TOKEN or WHATSAPP_PHONE_NUMBER_ID)');
//         return;
//       }

//       if (!job.data || !job.data.phone) {
//         console.warn('WhatsApp job missing phone number:', job.data);
//         return;
//       }

//       const url = `https://graph.facebook.com/v22.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

//       // Prefer sending text messages if provided, else fallback to image example
//       let payload;
//       // if (job.data.message) {
//       //   payload = {
//       //     messaging_product: "whatsapp",
//       //     to: job.data.phone,
//       //     type: "text",
//       //     text: { body: job.data.message },
//       //   };
//       // } else {
//         payload = {
//           messaging_product: "whatsapp",
//           recipient_type: "individual",
//           to: job.data.phone,
//           type: "image",
//           image: { link: "https://jpeg.org/images/aic-home.jpg" },
//         };
//       //}

//       const res = await axios.post(url, payload, {
//         headers: {
//           Authorization: `Bearer ${process.env.WHATSAPP_ACCESS_TOKEN}`,
//           "Content-Type": "application/json",
//         },
//       });

//       console.log('WhatsApp API response:', res.data);
//     } catch (err) {
//       console.error('WhatsApp send error:', err.response?.data || err.message || err);
//       throw err;
//     }
//   },
//   { connection: redisConnection }
// );