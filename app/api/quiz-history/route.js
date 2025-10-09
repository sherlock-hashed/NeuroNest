import { NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/configs/db";
import { QUIZ_RESULT_TABLE, STUDY_MATERIAL_TABLE } from "@/configs/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request) {
  const { userId } = await auth(); 

  if (!userId) {
    return new NextResponse("Unauthorized: User not signed in.", { status: 401 });
  }

  try {
const quizHistory = await db.select({
  id: QUIZ_RESULT_TABLE.id,
  score: QUIZ_RESULT_TABLE.score,
  totalQuestions: QUIZ_RESULT_TABLE.totalQuestions,
  feedback: QUIZ_RESULT_TABLE.feedback, 
  createdAt: QUIZ_RESULT_TABLE.createdAt,
  studyMaterialId: QUIZ_RESULT_TABLE.studyMaterialId, 
  studyMaterial: {
    courseLayout: STUDY_MATERIAL_TABLE.courseLayout,
  },
})
.from(QUIZ_RESULT_TABLE)
.leftJoin(
  STUDY_MATERIAL_TABLE,
  eq(QUIZ_RESULT_TABLE.studyMaterialId, STUDY_MATERIAL_TABLE.id)
)
.where(eq(QUIZ_RESULT_TABLE.userId, userId))
.orderBy(desc(QUIZ_RESULT_TABLE.createdAt));


    return NextResponse.json(quizHistory);

  } catch (error) {
    console.error("Error fetching quiz history:", error);
    return new NextResponse("Internal Server Error: Could not fetch history.", { status: 500 });
  }
}