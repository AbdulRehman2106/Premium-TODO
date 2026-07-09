"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useTaskStore } from "@/stores/taskStore";
import { requestNotificationPermission, showNotification } from "@/lib/notifications";
import { parseISO, isBefore, subMinutes } from "date-fns";
import { Notification3D } from "@/components/three/Notification3D";

export const NotificationManager = () => {
  const { tasks } = useTaskStore();
  const notifiedTasks = useRef<Set<string>>(new Set());
  const [show3DNotification, setShow3DNotification] = useState(false);
  const [currentMessage, setCurrentMessage] = useState("");

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const triggerNotification = useCallback((title: string, message: string) => {
    showNotification(title, message);
    setCurrentMessage(message);
    setShow3DNotification(true);
  }, []);

  const handle3DComplete = useCallback(() => {
    setShow3DNotification(false);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();

      tasks.forEach((task) => {
        if (!task.date || !task.time || task.status === 'done') return;

        const dueDateTime = parseISO(`${task.date}T${task.time}`);
        const reminderTime = task.reminderTime || 5;

        if (process.env.NODE_ENV !== 'production') {
          console.log(`[NotificationManager] Checking "${task.title}" due=${dueDateTime.toISOString()}`);
        }

        // 1. Before reminder time (e.g., 5 mins before)
        const beforeReminder = subMinutes(dueDateTime, reminderTime);
        if (isBefore(beforeReminder, now) && isBefore(now, dueDateTime) && !notifiedTasks.current.has(`${task.id}-remind`)) {
          triggerNotification("Task due soon!", `"${task.title}" is due in ${reminderTime} minutes.`);
          notifiedTasks.current.add(`${task.id}-remind`);
        }

        // 2. At due time
        if (isBefore(dueDateTime, now) && !notifiedTasks.current.has(`${task.id}-due`)) {
          triggerNotification("Task due now!", `"${task.title}" is due.`);
          notifiedTasks.current.add(`${task.id}-due`);
        }

        // 3. Expired (You missed this task)
        if (isBefore(dueDateTime, now) && !notifiedTasks.current.has(`${task.id}-expired`)) {
          triggerNotification("Task Expired!", `You missed the task: "${task.title}".`);
          notifiedTasks.current.add(`${task.id}-expired`);
        }
      });
    }, 10000); // Check every 10 seconds

    return () => clearInterval(interval);
  }, [tasks, triggerNotification]);

  return (
    <>
      <Notification3D
        show={show3DNotification}
        message={currentMessage}
        onComplete={handle3DComplete}
      />
    </>
  );
};
