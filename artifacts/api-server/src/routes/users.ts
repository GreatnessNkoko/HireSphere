import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { usersTable, educationTable, experienceTable, applicationsTable, savedJobsTable, notificationsTable, jobsTable, companiesTable } from "@workspace/db";
import { eq, and, count } from "drizzle-orm";
import { requireAuth, requireRole } from "../middlewares/auth";

const router: IRouter = Router();

router.get("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  if (!user) { res.status(404).json({ error: "User not found" }); return; }
  const education = await db.select().from(educationTable).where(eq(educationTable.userId, user.id));
  const experience = await db.select().from(experienceTable).where(eq(experienceTable.userId, user.id));
  res.json({
    id: user.id, name: user.name, email: user.email, role: user.role, status: user.status,
    phone: user.phone, location: user.location, bio: user.bio, skills: user.skills,
    resumeUrl: user.resumeUrl, profilePicture: user.profilePicture, createdAt: user.createdAt,
    education: education.map(e => ({ institution: e.institution, degree: e.degree, fieldOfStudy: e.fieldOfStudy, startYear: e.startYear, endYear: e.endYear, current: e.current })),
    experience: experience.map(e => ({ company: e.company, title: e.title, location: e.location, startDate: e.startDate, endDate: e.endDate, current: e.current, description: e.description })),
  });
});

router.patch("/users/profile", requireAuth, async (req, res): Promise<void> => {
  const { name, phone, location, bio, skills, resumeUrl, education, experience } = req.body;
  const updates: Record<string, unknown> = {};
  if (name != null) updates.name = name;
  if (phone !== undefined) updates.phone = phone;
  if (location !== undefined) updates.location = location;
  if (bio !== undefined) updates.bio = bio;
  if (skills != null) updates.skills = skills;
  if (resumeUrl !== undefined) updates.resumeUrl = resumeUrl;

  if (Object.keys(updates).length > 0) {
    await db.update(usersTable).set(updates).where(eq(usersTable.id, req.user!.id));
  }

  if (Array.isArray(education)) {
    await db.delete(educationTable).where(eq(educationTable.userId, req.user!.id));
    for (const e of education) {
      await db.insert(educationTable).values({ userId: req.user!.id, ...e });
    }
  }
  if (Array.isArray(experience)) {
    await db.delete(experienceTable).where(eq(experienceTable.userId, req.user!.id));
    for (const e of experience) {
      await db.insert(experienceTable).values({ userId: req.user!.id, ...e });
    }
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  const edu = await db.select().from(educationTable).where(eq(educationTable.userId, req.user!.id));
  const exp = await db.select().from(experienceTable).where(eq(experienceTable.userId, req.user!.id));
  res.json({
    id: user.id, name: user.name, email: user.email, role: user.role, status: user.status,
    phone: user.phone, location: user.location, bio: user.bio, skills: user.skills,
    resumeUrl: user.resumeUrl, profilePicture: user.profilePicture, createdAt: user.createdAt,
    education: edu.map(e => ({ institution: e.institution, degree: e.degree, fieldOfStudy: e.fieldOfStudy, startYear: e.startYear, endYear: e.endYear, current: e.current })),
    experience: exp.map(e => ({ company: e.company, title: e.title, location: e.location, startDate: e.startDate, endDate: e.endDate, current: e.current, description: e.description })),
  });
});

router.post("/users/profile/resume", requireAuth, async (req, res): Promise<void> => {
  const { resumeUrl } = req.body;
  if (!resumeUrl) { res.status(400).json({ error: "resumeUrl required" }); return; }
  await db.update(usersTable).set({ resumeUrl }).where(eq(usersTable.id, req.user!.id));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  const edu = await db.select().from(educationTable).where(eq(educationTable.userId, req.user!.id));
  const exp = await db.select().from(experienceTable).where(eq(experienceTable.userId, req.user!.id));
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, phone: user.phone, location: user.location, bio: user.bio, skills: user.skills, resumeUrl: user.resumeUrl, profilePicture: user.profilePicture, createdAt: user.createdAt, education: edu, experience: exp });
});

router.post("/users/profile/picture", requireAuth, async (req, res): Promise<void> => {
  const { profilePicture } = req.body;
  if (!profilePicture) { res.status(400).json({ error: "profilePicture required" }); return; }
  await db.update(usersTable).set({ profilePicture }).where(eq(usersTable.id, req.user!.id));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  const edu = await db.select().from(educationTable).where(eq(educationTable.userId, req.user!.id));
  const exp = await db.select().from(experienceTable).where(eq(experienceTable.userId, req.user!.id));
  res.json({ id: user.id, name: user.name, email: user.email, role: user.role, status: user.status, phone: user.phone, location: user.location, bio: user.bio, skills: user.skills, resumeUrl: user.resumeUrl, profilePicture: user.profilePicture, createdAt: user.createdAt, education: edu, experience: exp });
});

router.get("/users/dashboard", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const [appsCount] = await db.select({ count: count() }).from(applicationsTable).where(eq(applicationsTable.applicantId, uid));
  const [savedCount] = await db.select({ count: count() }).from(savedJobsTable).where(eq(savedJobsTable.userId, uid));
  const [unreadCount] = await db.select({ count: count() }).from(notificationsTable).where(and(eq(notificationsTable.userId, uid), eq(notificationsTable.readStatus, false)));
  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, uid)).limit(1);

  let profileCompletion = 20;
  if (user.phone) profileCompletion += 10;
  if (user.location) profileCompletion += 10;
  if (user.bio) profileCompletion += 15;
  if (user.skills && user.skills.length > 0) profileCompletion += 15;
  if (user.resumeUrl) profileCompletion += 20;
  if (user.profilePicture) profileCompletion += 10;

  const recentApps = await db
    .select({ id: applicationsTable.id, jobId: applicationsTable.jobId, applicantId: applicationsTable.applicantId, resumeUrl: applicationsTable.resumeUrl, coverLetter: applicationsTable.coverLetter, status: applicationsTable.status, recruiterFeedback: applicationsTable.recruiterFeedback, createdAt: applicationsTable.createdAt, updatedAt: applicationsTable.updatedAt, jobTitle: jobsTable.title, jobLocation: jobsTable.location, companyName: companiesTable.companyName, companyLogo: companiesTable.logo })
    .from(applicationsTable)
    .innerJoin(jobsTable, eq(applicationsTable.jobId, jobsTable.id))
    .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(applicationsTable.applicantId, uid))
    .orderBy(applicationsTable.createdAt)
    .limit(5);

  const allApps = await db.select().from(applicationsTable).where(eq(applicationsTable.applicantId, uid));
  const statusMap: Record<string, number> = {};
  for (const a of allApps) {
    statusMap[a.status] = (statusMap[a.status] ?? 0) + 1;
  }
  const applicationsByStatus = Object.entries(statusMap).map(([status, c]) => ({ status, count: c }));

  res.json({
    applicationsCount: Number(appsCount.count),
    savedJobsCount: Number(savedCount.count),
    profileCompletion,
    unreadNotifications: Number(unreadCount.count),
    recentApplications: recentApps.map(a => ({
      id: a.id, jobId: a.jobId, applicantId: a.applicantId, resumeUrl: a.resumeUrl, coverLetter: a.coverLetter,
      status: a.status, recruiterFeedback: a.recruiterFeedback, createdAt: a.createdAt,
      job: { id: a.jobId, title: a.jobTitle, location: a.jobLocation, companyName: a.companyName, companyLogo: a.companyLogo, employmentType: "full-time", status: "open", companyId: 0, recruiterId: 0, requirements: [], applicantsCount: 0, createdAt: a.createdAt },
    })),
    applicationsByStatus,
  });
});

router.get("/users/saved-jobs", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const uid = req.user!.id;
  const saved = await db
    .select({ job: jobsTable, companyName: companiesTable.companyName, companyLogo: companiesTable.logo })
    .from(savedJobsTable)
    .innerJoin(jobsTable, eq(savedJobsTable.jobId, jobsTable.id))
    .leftJoin(companiesTable, eq(jobsTable.companyId, companiesTable.id))
    .where(eq(savedJobsTable.userId, uid));

  const appRows = await db.select().from(applicationsTable).where(eq(applicationsTable.applicantId, uid));
  const appliedJobIds = new Set(appRows.map(a => a.jobId));
  const [countRows] = await db.select({ count: count() }).from(applicationsTable).where(eq(applicationsTable.applicantId, uid));

  res.json(saved.map(row => ({
    ...row.job,
    companyName: row.companyName,
    companyLogo: row.companyLogo,
    applicantsCount: 0,
  })));
});

router.post("/users/saved-jobs/:jobId", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const jobId = parseInt(raw, 10);
  const uid = req.user!.id;
  try {
    await db.insert(savedJobsTable).values({ userId: uid, jobId }).onConflictDoNothing();
    res.json({ message: "Job saved" });
  } catch {
    res.status(400).json({ error: "Could not save job" });
  }
});

router.delete("/users/saved-jobs/:jobId", requireAuth, requireRole("jobseeker"), async (req, res): Promise<void> => {
  const raw = Array.isArray(req.params.jobId) ? req.params.jobId[0] : req.params.jobId;
  const jobId = parseInt(raw, 10);
  const uid = req.user!.id;
  await db.delete(savedJobsTable).where(and(eq(savedJobsTable.userId, uid), eq(savedJobsTable.jobId, jobId)));
  res.json({ message: "Job unsaved" });
});

export default router;
