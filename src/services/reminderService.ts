import  schedule, { Job } from 'node-schedule';


const scheduledJobs = new Map<string, Job>();

export function cancleReminder(taskId: string) {
  const existingJob = scheduledJobs.get(taskId);

  if (existingJob) {
    existingJob.cancel();
    scheduledJobs.delete(taskId);
    console.log(`[Scheduler] Cancelled for the task ${taskId}`);
    
  }
}

export function scheduleReminder(taskId: string, dueDate: Date, taskTitle: string) {
  cancleReminder(taskId);

  const fireAt = new Date(dueDate.getTime() - 60 * 60 * 1000); // 1 hour before the due date

  if (fireAt <= new Date()) {
    console.log(`[Scheduler] Cannot schedule reminder for task ${taskId} as the fire time is in the past.`);
    return;
  }

  const job = schedule.scheduleJob(fireAt, () => {
    console.log(`\n [REMINDER] task "${taskTitle}" {id: ${taskId} is due in 1 hour `);
    
    // webhook here 
    
    scheduledJobs.delete(taskId);
  })

  
  if (job) {
    scheduledJobs.set(taskId, job);
    console.log(`[Scheduler] Scheduled reminder for task ${taskId} at ${fireAt}`);
  } else {
    console.log(`[Scheduler] Failed to schedule job for task ${taskId} (returned null)`);
  }
}