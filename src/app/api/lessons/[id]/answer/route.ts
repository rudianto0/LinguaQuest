import { NextResponse } from "next/server";
import { z } from "zod";
import { getApiUser, assertSameOrigin, handleApiError, ApiError } from "@/lib/api";
import { assertUnitAccess } from "@/lib/access";
import { findLesson } from "@/lib/curriculum";
import { isExerciseCorrect } from "@/lib/grading";

const schema = z.object({
  exerciseId: z.string().min(1),
  answer: z.union([z.string(), z.array(z.string())]).optional(),
});

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    assertSameOrigin(request);
    const user = await getApiUser();
    const { id } = await params;
    const location = findLesson(id);
    if (!location) throw new ApiError("Lesson tidak ditemukan.", 404);
    await assertUnitAccess(user, location.unit.id);

    const body = await request.json();
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("Data jawaban tidak valid.", 422);

    const exercise = location.lesson.exercises.find((item) => item.id === parsed.data.exerciseId);
    if (!exercise) throw new ApiError("Soal tidak ditemukan pada lesson ini.", 404);

    const correct = isExerciseCorrect(exercise, parsed.data.answer);
    return NextResponse.json({
      correct,
      correctAnswer: exercise.correctAnswer,
      explanation: exercise.explanation,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
