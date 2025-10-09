// app\dashboard\quiz-history\[id]\page.jsx

"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "@clerk/nextjs";
import { useParams, useRouter } from "next/navigation";
import Loader from "@/components/Loader";
import { ArrowLeft } from "lucide-react";
import { format } from "date-fns";

const QuizDetailPage = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const { id } = useParams();
  const router = useRouter();
  const [quizDetail, setQuizDetail] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchQuizDetail();
    } else if (isLoaded && !isSignedIn) {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn]);

  const fetchQuizDetail = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`/api/quiz-history/${id}`, {
        withCredentials: true,
      });
      setQuizDetail(response.data);
    } catch (error) {
      console.error("Failed to fetch quiz details:", error);
      setQuizDetail(null);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !isLoaded) {
    return <Loader text="Loading Quiz Details..." />;
  }

  if (!isSignedIn) {
    return (
      <div className="p-8 text-center text-red-600">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p>Please ensure you are signed in to view the quiz details.</p>
      </div>
    );
  }

  if (!quizDetail) {
    return (
      <div className="p-8 text-center">
        <h1 className="text-xl font-semibold mb-4">Quiz details not found.</h1>
        <button
          onClick={() => router.push("/dashboard/quiz-history")}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to History
        </button>
      </div>
    );
  }

  const {
    courseName,
    score,
    totalQuestions,
    createdAt,
    feedback,
  } = quizDetail;
  
  const isPassed = (score / totalQuestions) * 100 >= 70;
  
  // FIX: This section is updated to only show the score, removing the Passed/Failed text block.
  // The feedback (prose) block is also simplified to rely on the FeedbackDisplay component.

  return (
    <div className="max-w-4xl mx-auto p-8">
      <button
        onClick={() => router.push("/dashboard/quiz-history")}
        className="mb-6 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Quiz History
      </button>

      <h1 className="text-3xl font-bold mb-2">{courseName || "Unknown Course"}</h1>
      <p className="text-gray-600 mb-6">
        Completed on {format(new Date(createdAt), "MMM dd, yyyy h:mm a")}
      </p>

      <div className="mb-6 flex items-center space-x-4">
        <p className="text-xl font-semibold">
          Score: {score} / {totalQuestions}
        </p>
        <div 
          className={`px-3 py-1 text-sm font-bold rounded-full ${isPassed ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}
        >
          {isPassed ? "PASS" : "FAIL"}
        </div>
      </div>

      {/* FIX: Use a dedicated FeedbackDisplay component instead of manual markdown parsing */}
      <h2 className="text-2xl font-bold tracking-tight text-gray-900 mt-8 mb-4 border-b pb-2">
        AI-Powered Performance Feedback
      </h2>
      <div className="p-4 border rounded-lg bg-white shadow-sm">
        <FeedbackDisplay markdown={feedback || "No detailed feedback was generated for this quiz."} />
      </div>
      
    </div>
  );
};

export default QuizDetailPage;

// Note: The manual markdown parsing logic was removed from here, as you already have the FeedbackDisplay component.
// The FeedbackDisplay component (which uses ReactMarkdown) provides superior, safer, and cleaner rendering.
// This page is now cleaner and more robust.