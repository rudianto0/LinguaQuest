import type { ApiUser } from "@/lib/api";
import { ApiError } from "@/lib/api";
import { LEVEL_RANK, type LevelCode } from "@/lib/level-guard";
import { onboardingTarget } from "@/lib/onboarding";
import { findUnit } from "@/lib/curriculum";
import { getProgressSnapshot, isUnitUnlocked } from "@/lib/progress";
import type { UnitData } from "@/lib/curriculum/types";

function assertPlacement(user: ApiUser) {
  const target = onboardingTarget(user);
  if (target) {
    throw new ApiError("Pilih cara memulai belajarmu terlebih dahulu.", 403, { redirectTo: target });
  }
}

function assertLevel(user: ApiUser, level: LevelCode) {
  if (LEVEL_RANK[level] > LEVEL_RANK[user.maxUnlockedLevel]) {
    throw new ApiError("Level ini masih terkunci. Selesaikan ujian level sebelumnya.", 403, {
      redirectTo: "/learn",
    });
  }
}

export async function assertUnitAccess(user: ApiUser, unitId: string): Promise<UnitData> {
  assertPlacement(user);
  const location = findUnit(unitId);
  if (!location) throw new ApiError("Unit tidak ditemukan.", 404);
  assertLevel(user, location.level);
  const snapshot = await getProgressSnapshot(user.id);
  if (!isUnitUnlocked(location.level, location.unit, user.maxUnlockedLevel, snapshot.passedUnitIds)) {
    throw new ApiError("Unit ini masih terkunci. Lulus ujian unit sebelumnya terlebih dahulu.", 403, {
      redirectTo: "/learn",
    });
  }
  return location.unit;
}
