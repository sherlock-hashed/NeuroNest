import { db } from "@/configs/db";
import { QUIZ_RESULT_TABLE } from "@/configs/schema";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    // Destructure all required fields from the request body
    const { userId, studyMaterialId, score, totalQuestions, feedback } = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    // Ensure all necessary data is present and valid
    if (!studyMaterialId || score === undefined || totalQuestions === undefined) {
      return new NextResponse("Missing required fields (studyMaterialId, score, or totalQuestions)", { status: 400 });
    }
    
    // The studyMaterialId is typically a string route param, but the schema uses an integer.
    // Ensure it is parsed correctly *before* inserting.
    const parsedStudyMaterialId = parseInt(studyMaterialId);

    if (isNaN(parsedStudyMaterialId)) {
      return new NextResponse("Invalid studyMaterialId", { status: 400 });
    }

    await db.insert(QUIZ_RESULT_TABLE).values({
      userId: userId,
      // Use the parsed integer ID for the database insertion
      studyMaterialId: parsedStudyMaterialId, 
      score: score,
      totalQuestions: totalQuestions,
      // Use the provided feedback or null if it's missing
      feedback: feedback || null,
    });

    return NextResponse.json({ message: "Quiz result saved successfully" });
  } catch (error) {
    // Log the full error to the console for debugging
    console.error("Error saving quiz result:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}