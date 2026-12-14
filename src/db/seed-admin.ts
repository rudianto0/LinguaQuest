import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, pool } from "./index";
import { users } from "./schema";
import { generateRecoveryCode } from "../lib/recovery-code";

/**
 * Idempotent admin seeder.
 * Reads credentials from environment variables so no secrets live in the repo.
 */
export async function seedAdmin(): Promise<void> {
  const username = (process.env.ADMIN_USERNAME ?? "admin").trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const displayName = process.env.ADMIN_DISPLAY_NAME ?? "Administrator";

  if (!password || password.length < 6) {
    throw new Error("ADMIN_PASSWORD must be set (min 6 characters).");
  }
  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    throw new Error("ADMIN_USERNAME must be 3-20 chars: lowercase letters, numbers, underscore.");
  }

  const existing = await db.select({ id: users.id }).from(users).where(eq(users.username, username)).limit(1);
  if (existing.length > 0) {
    console.log(`Admin "${username}" already exists. Nothing to do.`);
    return;
  }

  const [passwordHash, recoveryHash] = await Promise.all([
    bcrypt.hash(password, 10),
    bcrypt.hash(generateRecoveryCode(), 10),
  ]);

  await db
    .insert(users)
    .values({
      username,
      displayName,
      passwordHash,
      recoveryCodeHash: recoveryHash,
      role: "admin",
      isActive: true,
      placementCompleted: true,
      onboardingPath: "placement",
      placedLevel: "C2",
      maxUnlockedLevel: "C2",
      currentLevel: "C2",
    })
    .onConflictDoNothing({ target: users.username });

  console.log(`Admin "${username}" created successfully.`);
}

const isDirectRun = process.argv[1]?.replace(/\\/g, "/").endsWith("seed-admin.ts");

if (isDirectRun) {
  seedAdmin()
    .then(async () => {
      await pool.end();
      process.exit(0);
    })
    .catch(async (error) => {
      console.error(error);
      await pool.end();
      process.exit(1);
    });
}
