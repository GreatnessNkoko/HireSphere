import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { applicationsTable, jobsTable, usersTable, companiesTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";
import { createNotification } from "../lib/notifications";

const router: IRouter = Router();

async function enrichApplication(app: typeof applicationsTable.$inferSelect) {
  const [job] = await db.select({ job: jobsTable, company: companiesTable })
    .from(jobsTable).leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(jobsTable.id, app.jobId)).limit(1);
  const [applicant] = await db.select().from(usersTable).where(eq(usersTable.id, app.applicantId)).limit(1);
  return {
    ...app,
    job: job ? {
      id: job.job.id, title: job.job.title, location: job.job.location, employmentType: job.job.employmentType,
      status: job.job.status, companyId: job.job.companyId, recruiterId: job.job.recruiterId,
      requirements: job.job.requirements, applicantsCount: 0, createdAt: job.job.createdAt,
      companyName: job.company?.companyName ?? null, companyLogo: job.company?.logo ?? null,
    } : undefined,
    applicant: applicant ? { id: applicant.id, name: applicant.name, email: applicant.email, role: applicant.role, status: applicant.status, profilePicture: applicant.profilePicture, createdAt: applicant.createdAt } : undefined,
  };
}

router.post("/jobs/:id/apply", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const jobId = parseInt(raw, 10);
  const uid = req.user!.id;
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, jobId)).limit(1);
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  if (job.status !== "open") { res.status(400).json({ error: "Job is closed" }); return; }
  const existing = await db.select().from(applicationsTable).where(and(eq(applicationsTable.jobId, jobId), eq(applicationsTable.applicantId, uid))).limit(1);
  if (existing.length > 0) { res.status(400).json({ error: "Already applied" }); return; }
  const { coverLetter, resumeUrl } = req.body;
  const [application] = await db.insert(applicationsTable).values({ jobId, applicantId: uid, coverLetter, resumeUrl }).returning();
  await createNotification(job.recruiterId, "New Application", `A new candidate has applied for ${job.title}`, "application");
  res.status(201).json(application);
});

router.get("/applications", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const apps = await db.select().from(applicationsTable).where(eq(applicationsTable.applicantId, uid)).orderBy(applicationsTable.createdAt);
  const enriched = await Promise.all(apps.map(enrichApplication));
  res.json(enriched);
});

router.get("/applications/:id", requireAuth, async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, id)).limit(1);
  if (!app) { res.status(404).json({ error: "Application not found" }); return; }
  if (req.user!.role === "jobseeker" && app.applicantId !== req.user!.id) { res.status(403).json({ error: "Forbidden" }); return; }
  res.json(await enrichApplication(app));
});

router.delete("/applications/:id", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [app] = await db.select().from(applicationsTable).where(and(eq(applicationsTable.id, id), eq(applicationsTable.applicantId, req.user!.id))).limit(1);
  if (!app) { res.status(404).json({ error: "Application not found" }); return; }
  await db.update(applicationsTable).set({ status: "withdrawn" }).where(eq(applicationsTable.id, id));
  res.json({ message: "Application withdrawn" });
});

router.patch("/applications/:id/status", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const { status, recruiterFeedback } = req.body;
  const validStatuses = ["reviewed", "shortlisted", "interview", "rejected"];
  if (!validStatuses.includes(status)) { res.status(400).json({ error: "Invalid status" }); return; }
  const [app] = await db.select().from(applicationsTable).where(eq(applicationsTable.id, id)).limit(1);
  if (!app) { res.status(404).json({ error: "Application not found" }); return; }
  const [job] = await db.select().from(jobsTable).where(eq(jobsTable.id, app.jobId)).limit(1);
  if (!job || job.recruiterId !== req.user!.id) { res.status(403).json({ error: "Forbidden" }); return; }
  const updates: Record<string, unknown> = { status };
  if (recruiterFeedback !== undefined) updates.recruiterFeedback = recruiterFeedback;
  const [updated] = await db.update(applicationsTable).set(updates).where(eq(applicationsTable.id, id)).returning();
  const msg = status === "shortlisted" ? "You have been shortlisted" : status === "interview" ? "You have been invited to an interview" : status === "rejected" ? "Your application status has been updated" : "Your application has been reviewed";
  await createNotification(app.applicantId, `Application ${status}`, `${msg} for ${job.title}`, "status_update");
  res.json(updated);
});

router.get("/recruiter/jobs/:id/applicants", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const jobId = parseInt(raw, 10);
  const [job] = await db.select().from(jobsTable).where(and(eq(jobsTable.id, jobId), eq(jobsTable.recruiterId, req.user!.id))).limit(1);
  if (!job) { res.status(404).json({ error: "Job not found" }); return; }
  const apps = await db.select({ app: applicationsTable, user: usersTable })
    .from(applicationsTable).innerJoin(usersTable, eq(applicationsTable.applicantId, usersTable.id))
    .where(eq(applicationsTable.jobId, jobId)).orderBy(applicationsTable.createdAt);
  res.json(apps.map(row => ({
    applicationId: row.app.id, applicantId: row.app.applicantId,
    applicantName: row.user.name, applicantEmail: row.user.email, applicantPhone: row.user.phone,
    profilePicture: row.user.profilePicture, resumeUrl: row.app.resumeUrl,
    coverLetter: row.app.coverLetter, status: row.app.status,
    recruiterFeedback: row.app.recruiterFeedback, skills: row.user.skills,
    createdAt: row.app.createdAt,
  })));
});

export default router;
