import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { companiesTable, jobsTable, usersTable } from "@workspace/db";
import { eq, count } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/companies", async (_req, res): Promise<void> => {
  const companies = await db.select().from(companiesTable).orderBy(companiesTable.createdAt);
  const jobCounts = await db.select({ companyId: jobsTable.companyId, count: count() }).from(jobsTable).where(eq(jobsTable.status, "open")).groupBy(jobsTable.companyId);
  const countMap = new Map(jobCounts.map(r => [r.companyId, Number(r.count)]));
  res.json(companies.map(c => ({ ...c, jobsCount: countMap.get(c.id) ?? 0 })));
});

router.get("/companies/my", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.recruiterId, req.user!.id)).limit(1);
  if (!company) { res.status(404).json({ error: "No company profile found" }); return; }
  const [jobCount] = await db.select({ count: count() }).from(jobsTable).where(eq(jobsTable.companyId, company.id));
  res.json({ ...company, jobsCount: Number(jobCount.count) });
});

router.post("/companies/my", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const existing = await db.select().from(companiesTable).where(eq(companiesTable.recruiterId, uid)).limit(1);
  if (existing.length > 0) { res.status(400).json({ error: "Company profile already exists" }); return; }
  const { companyName, description, logo, website, industry, location } = req.body;
  if (!companyName) { res.status(400).json({ error: "companyName required" }); return; }
  const [company] = await db.insert(companiesTable).values({ recruiterId: uid, companyName, description, logo, website, industry, location }).returning();
  res.status(201).json({ ...company, jobsCount: 0 });
});

router.patch("/companies/my", requireAuth, requireRole("recruiter"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.recruiterId, uid)).limit(1);
  if (!company) { res.status(404).json({ error: "No company profile found" }); return; }
  const updates: Record<string, unknown> = {};
  for (const f of ["companyName", "description", "logo", "website", "industry", "location"]) {
    if (req.body[f] !== undefined) updates[f] = req.body[f];
  }
  const [updated] = await db.update(companiesTable).set(updates).where(eq(companiesTable.id, company.id)).returning();
  const [jobCount] = await db.select({ count: count() }).from(jobsTable).where(eq(jobsTable.companyId, company.id));
  res.json({ ...updated, jobsCount: Number(jobCount.count) });
});

router.get("/companies/:id", async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);
  const [company] = await db.select().from(companiesTable).where(eq(companiesTable.id, id)).limit(1);
  if (!company) { res.status(404).json({ error: "Company not found" }); return; }
  const jobs = await db.select().from(jobsTable).where(eq(jobsTable.companyId, id));
  const [recruiter] = await db.select().from(usersTable).where(eq(usersTable.id, company.recruiterId)).limit(1);
  res.json({ ...company, jobsCount: jobs.length, jobs, recruiterName: recruiter?.name ?? null });
});

export default router;
