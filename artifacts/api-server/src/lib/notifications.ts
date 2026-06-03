import { db } from "@workspace/db";
import { notificationsTable } from "@workspace/db";

export async function createNotification(
  userId: number,
  title: string,
  message: string,
  type?: string
): Promise<void> {
  await db.insert(notificationsTable).values({ userId, title, message, type });
}
