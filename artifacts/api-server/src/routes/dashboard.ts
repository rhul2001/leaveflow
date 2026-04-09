import { Router, type IRouter } from "express";
import { eq, and, desc } from "drizzle-orm";
import { db, leavesTable, usersTable, leaveBalancesTable } from "@workspace/db";
import {
  GetDashboardSummaryResponse,
  GetLeaveCalendarQueryParams,
  GetLeaveCalendarResponse,
} from "@workspace/api-zod";
import { requireAuth, getOrCreateUser } from "./users";

const router: IRouter = Router();

router.get("/dashboard/summary", requireAuth, async (req: any, res: any): Promise<void> => {
  const currentUser = await getOrCreateUser(req.userId);
  const isManager = currentUser.role === "manager";
  const today = new Date().toISOString().split("T")[0];

  const allLeaves = isManager
    ? await db.select().from(leavesTable).orderBy(desc(leavesTable.createdAt))
    : [];

  const myLeaves = await db
    .select()
    .from(leavesTable)
    .where(eq(leavesTable.employeeId, req.userId))
    .orderBy(desc(leavesTable.createdAt));

  const pendingRequests = allLeaves.filter((l) => l.status === "pending").length;
  const approvedRequests = allLeaves.filter((l) => l.status === "approved").length;
  const rejectedRequests = allLeaves.filter((l) => l.status === "rejected").length;

  const totalEmployeesOnLeave = isManager
    ? new Set(
        allLeaves
          .filter(
            (l) => l.status === "approved" && l.startDate <= today && l.endDate >= today,
          )
          .map((l) => l.employeeId),
      ).size
    : 0;

  const myPendingRequests = myLeaves.filter((l) => l.status === "pending").length;
  const myApprovedRequests = myLeaves.filter((l) => l.status === "approved").length;

  const year = new Date().getFullYear();
  const [vacationBalance] = await db
    .select()
    .from(leaveBalancesTable)
    .where(
      and(
        eq(leaveBalancesTable.employeeId, req.userId),
        eq(leaveBalancesTable.leaveType, "vacation"),
        eq(leaveBalancesTable.year, year),
      ),
    );
  const myLeaveBalance = vacationBalance
    ? vacationBalance.totalDays - vacationBalance.usedDays
    : 0;

  const recentLeavesRaw = isManager
    ? allLeaves.slice(0, 10)
    : myLeaves.slice(0, 5);

  const recentLeaves = await Promise.all(
    recentLeavesRaw.map(async (leave) => {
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
    }),
  );

  res.json(
    GetDashboardSummaryResponse.parse({
      pendingRequests,
      approvedRequests,
      rejectedRequests,
      totalEmployeesOnLeave,
      myPendingRequests,
      myApprovedRequests,
      myLeaveBalance,
      recentLeaves,
    }),
  );
});

router.get("/dashboard/calendar", requireAuth, async (req: any, res: any): Promise<void> => {
  const params = GetLeaveCalendarQueryParams.safeParse(req.query);
  const startDate = params.success ? params.data.startDate : undefined;
  const endDate = params.success ? params.data.endDate : undefined;

  const approvedLeaves = await db
    .select()
    .from(leavesTable)
    .where(eq(leavesTable.status, "approved"))
    .orderBy(leavesTable.startDate);

  const filtered = approvedLeaves.filter((l) => {
    if (startDate && l.endDate < startDate) return false;
    if (endDate && l.startDate > endDate) return false;
    return true;
  });

  const enriched = await Promise.all(
    filtered.map(async (leave) => {
      const [user] = await db
        .select()
        .from(usersTable)
        .where(eq(usersTable.clerkId, leave.employeeId));
      return {
        id: leave.id,
        employeeId: leave.employeeId,
        employeeName: user
          ? `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email
          : null,
        leaveType: leave.leaveType,
        startDate: leave.startDate,
        endDate: leave.endDate,
        totalDays: leave.totalDays,
      };
    }),
  );

  res.json(GetLeaveCalendarResponse.parse(enriched));
});

export default router;
