import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, leaveBalancesTable, usersTable } from "@workspace/db";
import {
  ListBalancesQueryParams,
  ListBalancesResponse,
  UpdateBalanceParams,
  UpdateBalanceBody,
  UpdateBalanceResponse,
} from "@workspace/api-zod";
import { requireAuth, getOrCreateUser } from "./users";

const router: IRouter = Router();

const LEAVE_TYPES = ["vacation", "sick", "personal", "maternity", "paternity", "unpaid", "other"];
const DEFAULT_DAYS: Record<string, number> = {
  vacation: 20,
  sick: 10,
  personal: 5,
  maternity: 90,
  paternity: 14,
  unpaid: 0,
  other: 5,
};

async function ensureBalances(employeeId: string, year: number) {
  for (const leaveType of LEAVE_TYPES) {
    const [existing] = await db
      .select()
      .from(leaveBalancesTable)
      .where(
        and(
          eq(leaveBalancesTable.employeeId, employeeId),
          eq(leaveBalancesTable.leaveType, leaveType),
          eq(leaveBalancesTable.year, year),
        ),
      );
    if (!existing) {
      await db.insert(leaveBalancesTable).values({
        employeeId,
        leaveType,
        totalDays: DEFAULT_DAYS[leaveType] ?? 5,
        usedDays: 0,
        year,
      });
    }
  }
}

async function enrichBalance(balance: any) {
  const [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.clerkId, balance.employeeId));
  return {
    ...balance,
    remainingDays: balance.totalDays - balance.usedDays,
    employeeName: user
      ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email
      : null,
  };
}

router.get("/balances", requireAuth, async (req: any, res: any): Promise<void> => {
  const currentUser = await getOrCreateUser(req.userId);
  const params = ListBalancesQueryParams.safeParse(req.query);
  const employeeFilter = params.success ? params.data.employeeId : undefined;
  const year = new Date().getFullYear();

  if (currentUser.role !== "manager") {
    await ensureBalances(req.userId, year);
    const balances = await db
      .select()
      .from(leaveBalancesTable)
      .where(
        and(
          eq(leaveBalancesTable.employeeId, req.userId),
          eq(leaveBalancesTable.year, year),
        ),
      );
    const enriched = await Promise.all(balances.map(enrichBalance));
    res.json(ListBalancesResponse.parse(enriched));
    return;
  }

  if (employeeFilter) {
    await ensureBalances(employeeFilter, year);
    const balances = await db
      .select()
      .from(leaveBalancesTable)
      .where(
        and(
          eq(leaveBalancesTable.employeeId, employeeFilter),
          eq(leaveBalancesTable.year, year),
        ),
      );
    const enriched = await Promise.all(balances.map(enrichBalance));
    res.json(ListBalancesResponse.parse(enriched));
    return;
  }

  const users = await db.select().from(usersTable);
  for (const user of users) {
    await ensureBalances(user.clerkId, year);
  }

  const balances = await db
    .select()
    .from(leaveBalancesTable)
    .where(eq(leaveBalancesTable.year, year));
  const enriched = await Promise.all(balances.map(enrichBalance));
  res.json(ListBalancesResponse.parse(enriched));
});

router.put("/balances/:employeeId", requireAuth, async (req: any, res: any): Promise<void> => {
  const currentUser = await getOrCreateUser(req.userId);
  if (currentUser.role !== "manager") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }

  const params = UpdateBalanceParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const parsed = UpdateBalanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const year = parsed.data.year || new Date().getFullYear();
  const leaveType = parsed.data.leaveType || "vacation";

  const [existing] = await db
    .select()
    .from(leaveBalancesTable)
    .where(
      and(
        eq(leaveBalancesTable.employeeId, params.data.employeeId),
        eq(leaveBalancesTable.leaveType, leaveType),
        eq(leaveBalancesTable.year, year),
      ),
    );

  let balance;
  if (existing) {
    [balance] = await db
      .update(leaveBalancesTable)
      .set({ totalDays: parsed.data.totalDays ?? existing.totalDays })
      .where(eq(leaveBalancesTable.id, existing.id))
      .returning();
  } else {
    [balance] = await db
      .insert(leaveBalancesTable)
      .values({
        employeeId: params.data.employeeId,
        leaveType,
        totalDays: parsed.data.totalDays ?? 20,
        usedDays: 0,
        year,
      })
      .returning();
  }

  const enriched = await enrichBalance(balance);
  res.json(UpdateBalanceResponse.parse(enriched));
});

export default router;
