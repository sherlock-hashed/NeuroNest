// app\dashboard\quiz-history\components\QuizDetailsDialog.jsx
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { format } from "date-fns";
import { Trophy, Clock } from "lucide-react";
import FeedbackDisplay from "./FeedbackDisplay";

// CORRECT: Helper function now correctly extracts the course title from the nested courseLayout JSON object
const getCourseTitle = (quiz) => {
  const title = quiz.studyMaterial?.courseLayout?.course_title;
  return title || `Quiz #${quiz.id}`;
};



const QuizDetailsDialog = ({ isOpen, onOpenChange, quizData }) => {
  if (!quizData) return null;

  // CORRECT: Using the helper function to display the title
  const titleDisplay = getCourseTitle(quizData);

  // Define content for the Feedback section.
  const feedbackContent = quizData.feedback && quizData.feedback.trim() !== ''
      ? quizData.feedback
      : "No detailed AI-powered feedback was available for this quiz attempt.";

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            Quiz Result: {titleDisplay}
          </DialogTitle>
          <DialogDescription>
            Detailed breakdown of your performance and tailored feedback.
          </DialogDescription>
        </DialogHeader>

        {/* Overview Section - Now a 2-column layout */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 rounded-lg bg-gray-50 border">
          {/* Score Column */}
          <div className="flex items-center space-x-3">
            <Trophy className="w-5 h-5 text-yellow-600" />
            <div>
              <p className="text-sm text-gray-500">Score</p>
              <p className="text-lg font-bold text-gray-800">
                {quizData.score} / {quizData.totalQuestions}
              </p>
            </div>
          </div>

          {/* Date Completed Column */}
          <div className="flex items-center space-x-3">
            <Clock className="w-5 h-5 text-blue-600" />
            <div>
              <p className="text-sm text-gray-500">Date Completed</p>
              <p className="text-lg font-bold text-gray-800">
                {format(new Date(quizData.createdAt), 'MMM dd, yyyy h:mm a')}
              </p>
            </div>
          </div>
        </div>

        <Separator className="my-4" />

        {/* Feedback Section */}
        <h3 className="text-xl font-semibold mb-3">AI-Powered Performance Feedback</h3>
        <div className="p-4 border rounded-lg bg-white shadow-sm">
          <FeedbackDisplay markdown={feedbackContent} />
        </div>

      </DialogContent>
    </Dialog>
  );
};

export default QuizDetailsDialog;