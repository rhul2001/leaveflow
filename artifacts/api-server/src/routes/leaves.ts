import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, leavesTable, usersTable, leaveBalancesTable } from "@workspace/db";
import {
  ListLeavesQueryParams,
  ListLeavesResponse,
  CreateLeaveBody,
  GetLeaveParams,
  GetLeaveResponse,
  UpdateLeaveParams,
  UpdateLeaveBody,
  UpdateLeaveResponse,
  DeleteLeaveParams,
} from "@workspace/api-zod";
import { requireAuth, getOrCreateUser } from "./users";

const router: IRouter = Router();

async function enrichLeave(leave: any) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.clerkId, leave.employeeId));
  return {
    ...leave,
    employeeName: user
      ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email
      : null,
    employeeEmail: user?.email || null,
  };
}

function calcDays(startDate: string, endDate: string): number {
  const start = new Date(startDate);
  const end = new Date(endDate);
  const diff = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return Math.max(1, diff);
}

router.get("/leaves", requireAuth, async (req: any, res: any): Promise<void> => {
  const currentUser = await getOrCreateUser(req.userId);
  const params = ListLeavesQueryParams.safeParse(req.query);
  const statusFilter = params.success ? params.data.status : undefined;
  const employeeFilter = params.success ? params.data.employeeId : undefined;

  let query = db.select().from(leavesTable).$dynamic();

  if (currentUser.role !== "manager") {
    query = query.where(eq(leavesTable.employeeId, req.userId));
  } else if (employeeFilter) {
    query = query.where(eq(leavesTable.employeeId, employeeFilter));
  }

  const leaves = await query.orderBy(desc(leavesTable.createdAt));
  const filtered = statusFilter
    ? leaves.filter((l) => l.status === statusFilter)
    : leaves;

  const enriched = await Promise.all(filtered.map(enrichLeave));
  res.json(ListLeavesResponse.parse(enriched));
});

router.post("/leaves", requireAuth, async (req: any, res: any): Promise<void> => {
  const parsed = CreateLeaveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { leaveType, startDate, endDate, reason } = parsed.data;
  const totalDays = calcDays(startDate, endDate);

  const [leave] = await db
    .insert(leavesTable)
    .values({
      employeeId: req.userId,
      leaveType,
      startDate,
      endDate,
      totalDays,
      reason,
      status: "pending",
    })
    .returning();

  const enriched = await enrichLeave(leave);
  res.status(201).json(GetLeaveResponse.parse(enriched));
});

router.get("/leaves/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const params = GetLeaveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const [leave] = await db
    .select()
    .from(leavesTable)
    .where(eq(leavesTable.id, params.data.id));

  if (!leave) {
    res.status(404).json({ error: "Leave request not found" });
    return;
  }

  const currentUser = await getOrCreateUser(req.userId);
  if (currentUser.role !== "manager" && leave.employeeId !== req.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const enriched = await enrichLeave(leave);
  res.json(GetLeaveResponse.parse(enriched));
});

router.patch("/leaves/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const params = UpdateLeaveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const currentUser = await getOrCreateUser(req.userId);
  if (currentUser.role !== "manager") {
    res.status(403).json({ error: "Only managers can approve or reject leave requests" });
    return;
  }

  const parsed = UpdateLeaveBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const [existing] = await db
    .select()
    .from(leavesTable)
    .where(eq(leavesTable.id, params.data.id));

  if (!existing) {
    res.status(404).json({ error: "Leave request not found" });
    return;
  }

  const [leave] = await db
    .update(leavesTable)
    .set({
      status: parsed.data.status,
      managerId: req.userId,
      managerComment: parsed.data.managerComment,
    })
    .where(eq(leavesTable.id, params.data.id))
    .returning();

  if (parsed.data.status === "approved") {
    const [balance] = await db
      .select()
      .from(leaveBalancesTable)
      .where(
        and(
          eq(leaveBalancesTable.employeeId, existing.employeeId),
          eq(leaveBalancesTable.leaveType, existing.leaveType),
          eq(leaveBalancesTable.year, new Date().getFullYear()),
        ),
      );
    if (balance) {
      await db
        .update(leaveBalancesTable)
        .set({ usedDays: balance.usedDays + existing.totalDays })
        .where(eq(leaveBalancesTable.id, balance.id));
    }
  }

  if (parsed.data.status === "rejected" && existing.status === "approved") {
    const [balance] = await db
      .select()
      .from(leaveBalancesTable)
      .where(
        and(
          eq(leaveBalancesTable.employeeId, existing.employeeId),
          eq(leaveBalancesTable.leaveType, existing.leaveType),
          eq(leaveBalancesTable.year, new Date().getFullYear()),
        ),
      );
    if (balance) {
      await db
        .update(leaveBalancesTable)
        .set({ usedDays: Math.max(0, balance.usedDays - existing.totalDays) })
        .where(eq(leaveBalancesTable.id, balance.id));
    }
  }

  const enriched = await enrichLeave(leave);
  res.json(UpdateLeaveResponse.parse(enriched));
});

router.delete("/leaves/:id", requireAuth, async (req: any, res: any): Promise<void> => {
  const params = DeleteLeaveParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const [leave] = await db
    .select()
    .from(leavesTable)
    .where(eq(leavesTable.id, params.data.id));

  if (!leave) {
    res.status(404).json({ error: "Leave request not found" });
    return;
  }

  if (leave.employeeId !== req.userId) {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  if (leave.status !== "pending") {
    res.status(400).json({ error: "Only pending leave requests can be cancelled" });
    return;
  }

  await db.delete(leavesTable).where(eq(leavesTable.id, params.data.id));
  res.sendStatus(204);
});

export default router;
