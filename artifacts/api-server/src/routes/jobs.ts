import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { jobsTable, companiesTable, applicationsTable, savedJobsTable } from "@workspace/db";
import { eq, and, ilike, count, sql } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

function buildJobResponse(job: typeof jobsTable.$inferSelect, company: { companyName: string | null; logo: string | null } | null, appCount: number) {
  return {
    id: job.id, title: job.title, description: job.description,
    requirements: job.requirements, salary: job.salary, location: job.location,
    category: job.category, employmentType: job.employmentType, deadline: job.deadline,
    status: job.status, companyId: job.companyId, recruiterId: job.recruiterId,
    companyName: company?.companyName ?? null, companyLogo: company?.logo ?? null,
    applicantsCount: appCount, createdAt: job.createdAt,
  };
}

router.get("/jobs", async (req, res): Promise<void> => {
  const { q, location, category, employmentType, status, page = "1", limit = "20" } = req.query as Record<string, string>;
  const pageNum = Math.max(1, parseInt(page, 10));
  const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
  const offset = (pageNum - 1) * limitNum;

  let query = db.select({ job: jobsTable, company: companiesTable }).from(jobsTable)
    .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id));

  const conditions = [];
  if (status) conditions.push(eq(jobsTable.status, status as "open" | "closed"));
  else conditions.push(eq(jobsTable.status, "open"));
  if (q) conditions.push(ilike(jobsTable.title, `%${q}%`));
  if (location) conditions.push(ilike(jobsTable.location, `%${location}%`));
  if (category) conditions.push(eq(jobsTable.category, category));
  if (employmentType) conditions.push(eq(jobsTable.employmentType, employmentType as "full-time" | "part-time" | "contract" | "internship" | "remote"));

  const results = await db.select({ job: jobsTable, company: companiesTable })
    .from(jobsTable)
    .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(jobsTable.createdAt)
    .limit(limitNum).offset(offset);

  const [totalRow] = await db.select({ count: count() }).from(jobsTable)
    .where(conditions.length > 0 ? and(...conditions) : undefined);
  const total = Number(totalRow.count);

  const appCounts = await db.select({ jobId: applicationsTable.jobId, count: count() })
    .from(applicationsTable).groupBy(applicationsTable.jobId);
  const countMap = new Map(appCounts.map(r => [r.jobId, Number(r.count)]));

  const jobs = results.map(r => buildJobResponse(r.job, r.company, countMap.get(r.job.id) ?? 0));
  res.json({ jobs, total, page: pageNum, totalPages: Math.ceil(total / limitNum) });
});

router.get("/jobs/featured", async (_req, res): Promise<void> => {
  const results = await db.select({ job: jobsTable, company: companiesTable })
    .from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(jobsTable.status, "open")).orderBy(jobsTable.createdAt).limit(8);
  const appCounts = await db.select({ jobId: applicationsTable.jobId, count: count() }).from(applicationsTable).groupBy(applicationsTable.jobId);
  const countMap = new Map(appCounts.map(r => [r.jobId, Number(r.count)]));
  res.json(results.map(r => buildJobResponse(r.job, r.company, countMap.get(r.job.id) ?? 0)));
});

router.get("/jobs/categories", async (_req, res): Promise<void> => {
  const rows = await db.select({ category: jobsTable.category, count: count() })
    .from(jobsTable).where(eq(jobsTable.status, "open")).groupBy(jobsTable.category);
  res.json(rows.map(r => ({ category: r.category ?? "Other", count: Number(r.count) })));
});

router.post("/jobs", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.recruiterId, uid)).limit(1);
  if (!company) { res.status(400).json({ error: "You must create a company profile first" }); return; }
  const { title, description, requirements, salary, location, category, employmentType, deadline } = req.body;
  if (!title || !location) { res.status(400).json({ error: "title and location required" }); return; }
  const [job] = await db.insert(jobsTable).values({
    recruiterId: uid, companyId: company.id, title, description, requirements: requirements ?? [],
    salary, location, category, employmentType: employmentType ?? "full-time", deadline, status: "open",
  }).returning();
  res.status(201).json(buildJobResponse(job, company, 0));
});

router.get("/jobs/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [result] = await db.select({ job: jobsTable, company: companiesTable })
    .from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(jobsTable.id, id)).limit(1);
  if (!result) { res.status(404).json({ error: "Job not found" }); return; }
  const [appCount] = await db.select({ count: count() }).from(applicationsTable).where(eq(applicationsTable.jobId, id));

  let hasApplied = false;
  let isSaved = false;
  const authHeader = req.headers.authorization;
  if (authHeader?.startsWith("Bearer ")) {
    try {
      const jwt = await import("jsonwebtoken");
      const payload = jwt.default.verify(authHeader.slice(7), process.env.JWT_SECRET ?? "hiresphere-secret-2026") as { id: number };
      const [app] = await db.select().from(applicationsTable).where(and(eq(applicationsTable.jobId, id), eq(applicationsTable.applicantId, payload.id))).limit(1);
      hasApplied = !!app;
      const [saved] = await db.select().from(savedJobsTable).where(and(eq(savedJobsTable.jobId, id), eq(savedJobsTable.userId, payload.id))).limit(1);
      isSaved = !!saved;
    } catch {}
  }

  const base = buildJobResponse(result.job, result.company, Number(appCount.count));
  res.json({ ...base, company: result.company, hasApplied, isSaved });
});

router.patch("/jobs/:id", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [job] = await db.select().from(jobsTable).where(and(eq(jobsTable.id, id), eq(jobsTable.recruiterId, req.user!.id))).limit(1);
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  const updates: Record<string, unknown> = {};
  const fields = ["title", "description", "requirements", "salary", "location", "category", "employmentType", "deadline"];
  for (const f of fields) if (req.body[f] !== undefined) updates[f] = req.body[f];
  const [updated] = await db.update(jobsTable).set(updates).where(eq(jobsTable.id, id)).returning();
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, updated.companyId)).limit(1);
  const [appCount] = await db.select({ count: count() }).from(applicationsTable).where(eq(applicationsTable.jobId, id));
  res.json(buildJobResponse(updated, company, Number(appCount.count)));
});

router.delete("/jobs/:id", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [job] = await db.select().from(jobsTable).where(and(eq(jobsTable.id, id), eq(jobsTable.recruiterId, req.user!.id))).limit(1);
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  await db.delete(jobsTable).where(eq(jobsTable.id, id));
  res.json({ message: "Job deleted" });
});

router.patch("/jobs/:id/status", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { status } = req.body;
  if (!["open", "closed"].includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }
  const [job] = await db.select().from(jobsTable).where(and(eq(jobsTable.id, id), eq(jobsTable.recruiterId, req.user!.id))).limit(1);
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  const [updated] = await db.update(jobsTable).set({ status }).where(eq(jobsTable.id, id)).returning();
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, updated.companyId)).limit(1);
  const [appCount] = await db.select({ count: count() }).from(applicationsTable).where(eq(applicationsTable.jobId, id));
  res.json(buildJobResponse(updated, company, Number(appCount.count)));
});

// Recruiter
router.get("/recruiter/dashboard", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const [activeCount] = await db.select({ count: count() }).from(jobsTable).where(and(eq(jobsTable.recruiterId, uid), eq(jobsTable.status, "open")));
  const [closedCount] = await db.select({ count: count() }).from(jobsTable).where(and(eq(jobsTable.recruiterId, uid), eq(jobsTable.status, "closed")));
  const myJobs = await db.select().from(jobsTable).where(eq(jobsTable.recruiterId, uid));
  const myJobIds = myJobs.map(j => j.id);
  const allApps = myJobIds.length > 0
    ? await db.select().from(applicationsTable).where(sql`${applicationsTable.jobId} = ANY(${sql.raw("ARRAY[" + myJobIds.join(",") + "]::int[]")})`)
    : [];
  const totalApps = allApps.length;
  const statusMap: Record<string, number> = {};
  for (const a of allApps) { statusMap[a.status] = (statusMap[a.status] ?? 0) + 1; }
  const applicationsByStatus = Object.entries(statusMap).map(([status, c]) => ({ status, count: c }));
  const jobPerformance = myJobs.map(j => ({
    jobId: j.id, title: j.title, status: j.status,
    applicantsCount: allApps.filter(a => a.jobId === j.id).length,
  }));
  const recentApps = await db.select({
    id: applicationsTable.id, jobId: applicationsTable.jobId, applicantId: applicationsTable.applicantId,
    resumeUrl: applicationsTable.resumeUrl, coverLetter: applicationsTable.coverLetter, status: applicationsTable.status,
    recruiterFeedback: applicationsTable.recruiterFeedback, createdAt: applicationsTable.createdAt, updatedAt: applicationsTable.updatedAt,
  }).from(applicationsTable)
    .where(myJobIds.length > 0 ? sql`${applicationsTable.jobId} = ANY(${sql.raw("ARRAY[" + myJobIds.join(",") + "]::int[]")})` : eq(applicationsTable.jobId, -1))
    .orderBy(applicationsTable.createdAt).limit(5);
  res.json({ activeJobsCount: Number(activeCount.count), closedJobsCount: Number(closedCount.count), totalApplications: totalApps, recentApplications: recentApps, applicationsByStatus, jobPerformance });
});

router.get("/recruiter/jobs", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const results = await db.select({ job: jobsTable, company: companiesTable })
    .from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(jobsTable.recruiterId, uid)).orderBy(jobsTable.createdAt);
  const appCounts = await db.select({ jobId: applicationsTable.jobId, count: count() }).from(applicationsTable).groupBy(applicationsTable.jobId);
  const countMap = new Map(appCounts.map(r => [r.jobId, Number(r.count)]));
  res.json(results.map(r => buildJobResponse(r.job, r.company, countMap.get(r.job.id) ?? 0)));
});

export default router;
