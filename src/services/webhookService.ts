import axios from "axios";
import { resolve } from "node:dns";

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function sendWebhook(
  taskId: string,
  taskTitle: string,
  completedAt: Date,
  userId: string,
) {
  const WEBHOOK_URL = process.env.WEBHOOK_URL as string;
  if (!WEBHOOK_URL) {
    console.error("WEBHOOK_URL is not defined in environment variables.");
    return;
  }
  const payload = {
    taskId,
    taskTitle,
    completedAt,
    userId,
  };
  const maxAttempt = 3;

  for (let attempt = 0; attempt <= maxAttempt; attempt++) {
    try {
      console.log(
        `[Webhook] Attempting to send webhook for task ${taskId}, attempt ${attempt + 1}`,
      );

      await axios.post(WEBHOOK_URL, payload);
      console.log(`[Webhook] sent successfully for task ${taskId}`);
      return;
    } catch (error) {
      console.error(`[webhook] Attempt ${attempt + 1} failed:`, error);
      if (attempt === maxAttempt) {
        console.error(
          "[webhook] Max retry attempts reached. Webhook delivery failed.",
        );
        return;
      }
    }

    const delay = Math.pow(2, attempt) * 1000;
    console.log(`Waiting for ${delay / 1000} seconds before retrying...`);
    await sleep(delay);
  }
}
