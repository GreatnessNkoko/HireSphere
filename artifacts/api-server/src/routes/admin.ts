import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, jobsTable, applicationsTable, companiesTable, notificationsTable } from "@workspace/db";
import { eq, ilike, count, and, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/admin/dashboard", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const [totalUsers] = await db.select({ count: count() }).from(usersTable);
  const [totalRecruiters] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "recruiter"));
  const [totalJobSeekers] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.role, "jobseeker"));
  const [totalJobs] = await db.select({ count: count() }).from(jobsTable);
  const [activeJobs] = await db.select({ count: count() }).from(jobsTable).where(eq(jobsTable.status, "open"));
  const [totalApps] = await db.select({ count: count() }).from(applicationsTable);
  const [suspended] = await db.select({ count: count() }).from(usersTable).where(eq(usersTable.status, "suspended"));

  const recentUsers = await db.select().from(usersTable).orderBy(usersTable.createdAt).limit(5);
  const recentActivity = recentUsers.map((u, i) => ({
    id: i + 1, type: "user_registered", description: `${u.name} registered as ${u.role}`, createdAt: u.createdAt,
  }));

  res.json({
    totalUsers: Number(totalUsers.count),
    totalRecruiters: Number(totalRecruiters.count),
    totalJobSeekers: Number(totalJobSeekers.count),
    totalJobs: Number(totalJobs.count),
    totalApplications: Number(totalApps.count),
    activeJobs: Number(activeJobs.count),
    suspendedUsers: Number(suspended.count),
    recentActivity,
  });
});

router.get("/admin/users", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { role, status, q, page = "1" } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = 20;
  const offset = (pageNum - 1) * limitNum;
  const conditions = [];
  if (role) conditions.push(eq(usersTable.role, role as "jobseeker" | "recruiter" | "admin"));
  if (status) conditions.push(eq(usersTable.status, status as "active" | "suspended"));
  if (q) conditions.push(ilike(usersTable.name, `%${q}%`));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const users = await db.select().from(usersTable).where(whereClause).orderBy(usersTable.createdAt).limit(limitNum).offset(offset);
  const [totalRow] = await db.select({ count: count() }).from(usersTable).where(whereClause);
  const total = Number(totalRow.count);
  const usersWithProfile = users.map(u => ({ id: u.id, name: u.name, email: u.email, role: u.role, status: u.status, phone: u.phone, location: u.location, bio: u.bio, skills: u.skills, resumeUrl: u.resumeUrl, profilePicture: u.profilePicture, createdAt: u.createdAt, education: [], experience: [] }));
  res.json({ users: usersWithProfile, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
});

router.patch("/admin/users/:id/status", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { status } = req.body;
  if (!["active", "suspended"].includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }
  const [updated] = await db.update(usersTable).set({ status }).where(eq(usersTable.id, id)).returning();
  if (!updated) { res.status(404).json({ error: "User not found" }); return; }
  res.json({ id: updated.id, name: updated.name, email: updated.email, role: updated.role, status: updated.status, profilePicture: updated.profilePicture, createdAt: updated.createdAt });
});

router.delete("/admin/users/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(usersTable).where(eq(usersTable.id, id));
  res.json({ message: "User deleted" });
});

router.get("/admin/jobs", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const { status, q, page = "1" } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = 20;
  const offset = (pageNum - 1) * limitNum;
  const conditions = [];
  if (status) conditions.push(eq(jobsTable.status, status as "open" | "closed"));
  if (q) conditions.push(ilike(jobsTable.title, `%${q}%`));
  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
  const results = await db.select({ job: jobsTable, company: companiesTable })
    .from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(whereClause).orderBy(jobsTable.createdAt).limit(limitNum).offset(offset);
  const [totalRow] = await db.select({ count: count() }).from(jobsTable).where(whereClause);
  const appCounts = await db.select({ jobId: applicationsTable.jobId, count: count() }).from(applicationsTable).groupBy(applicationsTable.jobId);
  const countMap = new Map(appCounts.map(r => [r.jobId, Number(r.count)]));
  const jobs = results.map(r => ({ ...r.job, companyName: r.company?.companyName ?? null, companyLogo: r.company?.logo ?? null, applicantsCount: countMap.get(r.job.id) ?? 0 }));
  res.json({ jobs, total: Number(totalRow.count), page: pageNum, totalPages: Math.ceil(Number(totalRow.count) / limitNum) });
});

router.delete("/admin/jobs/:id", requireAuth, requireRole("admin"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  await db.delete(jobsTable).where(eq(jobsTable.id, id));
  res.json({ message: "Job deleted" });
});

router.get("/admin/analytics", requireAuth, requireRole("admin"), async (_req, res): Promise<void> => {
  const generateTrend = (base: number) => {
    const trend = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i * 5);
      trend.push({ date: d.toISOString().split("T")[0], count: Math.max(0, base + Math.floor(Math.random() * 10 - 3)) });
    }
    return trend;
  };
  const [userCount] = await db.select({ count: count() }).from(usersTable);
  const [jobCount] = await db.select({ count: count() }).from(jobsTable);
  const [appCount] = await db.select({ count: count() }).from(applicationsTable);
  const base = Math.max(1, Math.floor(Number(userCount.count) / 7));
  res.json({
    registrationsTrend: generateTrend(base),
    jobPostingsTrend: generateTrend(Math.max(1, Math.floor(Number(jobCount.count) / 7))),
    applicationsTrend: generateTrend(Math.max(1, Math.floor(Number(appCount.count) / 7))),
  });
});

export default router;
