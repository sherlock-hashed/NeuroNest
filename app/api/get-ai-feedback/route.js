import { generateFeedbackAiModel } from "@/configs/AiModel";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { userId, score, totalQuestions, quizQuestions, userAnswers } = await req.json();

    if (!userId) {
      return new NextResponse("Unauthorized", { status: 401 });
    }

    if (score === undefined || totalQuestions === undefined || !quizQuestions || !userAnswers) {
      return new NextResponse("Missing required fields", { status: 400 });
    }
    
    const incorrectAnswers = userAnswers.filter(ans => !ans.isCorrect);
    let aiPrompt;

    if (incorrectAnswers.length > 0) {
      aiPrompt = `
You are a knowledgeable and encouraging tutor. Your task is to provide detailed, constructive feedback on a quiz.

The user just completed a quiz and scored ${score} out of ${totalQuestions}. They struggled with the following questions:

${incorrectAnswers.map(ans => {
  const questionDetails = quizQuestions.find(q => q.id === ans.questionId);
  return `---
**Question:** "${ans.question}"
- **User's Answer:** "${questionDetails?.options[ans.userAnswer]}"
- **Correct Answer:** "${questionDetails?.options[ans.correctAnswer]}"
- **Explanation:** "${questionDetails?.explanation}"
---
`;
}).join('\n')}

Based on this data, write detailed, constructive feedback that:

1.  **Starts with a supportive and respectful introduction** acknowledging the user's effort.
2.  **Clearly explains the correct concepts** behind each incorrect answer in an educational and accessible tone.
3.  **Provides specific suggestions or study tips** for improving in those areas.
4.  **Avoids being overly critical** or generic—make the feedback personalized and helpful.

Structure your response using markdown with the following format:

## Quiz Performance Review

(Your introductory paragraph here.)

## Areas for Improvement

(A brief sentence introducing the section.)

${incorrectAnswers.map(ans => {
  const questionDetails = quizQuestions.find(q => q.id === ans.questionId);
  return `### ${questionDetails.topic || 'Question'}

- **The Concept:** [Explain the correct concept clearly.]
- **What to Review:** [Provide a specific, actionable study tip.]
`;
}).join('\n')}

## Your Next Steps

(A final paragraph with encouraging words and actionable advice for future learning.)

The tone should be professional, positive, and informative.
`;

    } else {
      aiPrompt = `
You are a knowledgeable and encouraging tutor. Your task is to provide positive and motivating feedback on a quiz.

The user answered all questions correctly, scoring ${score} out of ${totalQuestions}.

Write a brief but thoughtful message that:

1.  **Congratulates the user** on their perfect score.
2.  **Reinforces the key concepts** covered in the quiz.
3.  **Encourages continued learning** and curiosity.
4.  **Maintains a professional and motivating tone.**

Structure your response using markdown with the following format:

## Outstanding Performance!

(Your congratulatory paragraph here, reinforcing the concepts.)

## Keep Up the Great Work!

(A brief final paragraph with a motivating message about future learning.)
`;
    }

    const feedback = await generateFeedbackAiModel(aiPrompt);

    return NextResponse.json({ feedback });
  } catch (error) {
    console.error("Error generating AI feedback:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}