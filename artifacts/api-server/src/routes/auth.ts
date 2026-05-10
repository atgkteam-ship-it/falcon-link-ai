import { Router, type IRouter } from "express";
import { OAuth2Client } from "google-auth-library";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { GoogleAuthBody, GetMeResponse, GoogleAuthResponse, LogoutResponse } from "@workspace/api-zod";

const router: IRouter = Router();

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Extend session type
declare module "express-session" {
  interface SessionData {
    userId: number;
  }
}

router.get("/auth/me", async (req, res): Promise<void> => {
  const userId = req.session.userId;
  if (!userId) {
    res.status(401).json({ error: "Not authenticated" });
    return;
  }

  const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
  if (!user) {
    req.session.destroy(() => {});
    res.status(401).json({ error: "User not found" });
    return;
  }

  res.json(GetMeResponse.parse({
    ...user,
    createdAt: user.createdAt.toISOString(),
  }));
});

router.post("/auth/google", async (req, res): Promise<void> => {
  const parsed = GoogleAuthBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, name, picture, googleId } = parsed.data;

  // Find or create user
  let [user] = await db.select().from(usersTable).where(eq(usersTable.googleId, googleId));
  let isNewUser = false;

  if (!user) {
    isNewUser = true;
    [user] = await db.insert(usersTable).values({
      email,
      name,
      picture: picture ?? null,
      googleId,
      role: "customer",
    }).returning();
  }

  req.session.userId = user.id;

  res.json(GoogleAuthResponse.parse({
    user: {
      ...user,
      createdAt: user.createdAt.toISOString(),
    },
    isNewUser,
  }));
});

router.post("/auth/logout", async (req, res): Promise<void> => {
  req.session.destroy(() => {});
  res.json(LogoutResponse.parse({ success: true, message: "Logged out" }));
});

export default router;
