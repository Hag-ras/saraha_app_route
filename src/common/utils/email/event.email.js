import { EventEmitter } from "node:events";
import { sendEmail } from "./send.email.js";
import { templates } from "./templates.email.js";


export const emailEvent = new EventEmitter();

emailEvent.on('sendEmail', async({recipients, subject, data})=>{
    try {
        await sendEmail({
            ...recipients,
            subject,
            html: templates[subject](data)
        })
    } catch (error) {
        console.error("Failed to send email:", error)
    }
})