import { Router, type IRouter } from "express";
import { getAuth } from "@clerk/express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import {
  GetMeResponse,
  UpdateMeBody,
  UpdateMeResponse,
  ListUsersResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

const requireAuth = (req: any, res: any, next: any) => {
  const auth = getAuth(req);
  const userId = auth?.sessionClaims?.userId || auth?.userId;
  if (!userId) {
    res.status(401).json({ error: "Unauthorized" });
    return;
  }
  req.userId = userId;
  next();
};

async function getOrCreateUser(clerkId: string): Promise<any> {
  let [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.clerkId, clerkId));
  if (!user) {
    [user] = await db
      .insert(usersTable)
      .values({ clerkId, email: "", role: "employee" })
      .returning();
  }
  return user;
}

router.get("/users/me", requireAuth, async (req: any, res: any): Promise<void> => {
  const user = await getOrCreateUser(req.userId);
  res.json(GetMeResponse.parse(user));
});

router.put("/users/me", requireAuth, async (req: any, res: any): Promise<void> => {
  const parsed = UpdateMeBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }
  let [user] = await db
    .select()
    .from(usersTable)
    .where(eq(usersTable.clerkId, req.userId));
  if (!user) {
    [user] = await db
      .insert(usersTable)
      .values({ clerkId: req.userId, email: "", role: "employee", ...parsed.data })
      .returning();
  } else {
    [user] = await db
      .update(usersTable)
      .set(parsed.data)
      .where(eq(usersTable.clerkId, req.userId))
      .returning();
  }
  res.json(UpdateMeResponse.parse(user));
});

router.get("/users", requireAuth, async (req: any, res: any): Promise<void> => {
  const currentUser = await getOrCreateUser(req.userId);
  if (currentUser.role !== "manager") {
    res.status(403).json({ error: "Forbidden" });
    return;
  }
  const users = await db.select().from(usersTable);
  res.json(ListUsersResponse.parse(users));
});

export { getOrCreateUser, requireAuth };
export default router;
