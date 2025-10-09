// app\dashboard\quiz-history\page.jsx
"use client";

import { useEffect, useState, useMemo } from "react";
import axios from "axios";
import { useAuth } from "@clerk/nextjs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import Loader from "@/components/Loader";
import QuizDetailsDialog from "./components/QuizDetailsDialog";
import { format } from "date-fns";
import {
  History,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Eye
} from "lucide-react";

const getCourseTitle = (quiz) => {
  const title = quiz.studyMaterial?.courseLayout?.course_title;
  return title || `Quiz #${quiz.id}`;
};



const QuizHistoryPage = () => {
  const { isLoaded, isSignedIn } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  const [selectedQuiz, setSelectedQuiz] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'descending' });

  useEffect(() => {
    if (isLoaded && isSignedIn) {
      fetchQuizHistory();
    } else if (isLoaded && !isSignedIn) {
      setLoading(false);
    }
  }, [isLoaded, isSignedIn]);

  const fetchQuizHistory = async () => {
    setLoading(true);
    try {
      const response = await axios.get("/api/quiz-history", {
        withCredentials: true,
      });
      setHistory(response.data);
    } catch (error) {
      console.error("Failed to fetch quiz history:", error);
      setHistory([]);
    } finally {
      setLoading(false);
    }
  };

  const handleViewDetails = (quiz) => {
    setSelectedQuiz(quiz);
    setIsModalOpen(true);
  };

  // Sorting Logic
  const sortedHistory = useMemo(() => {
    let sortableItems = [...history];
    if (sortConfig.key !== null) {
      sortableItems.sort((a, b) => {
        // Handle sorting for course name (which is a derived property)
        let aValue = a[sortConfig.key];
        let bValue = b[sortConfig.key];

        if (sortConfig.key === 'courseLayout') {
            aValue = getCourseTitle(a);
            bValue = getCourseTitle(b);
        }

        if (aValue < bValue) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (aValue > bValue) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }
    return sortableItems;
  }, [history, sortConfig]);

  const requestSort = (key) => {
    let direction = 'ascending';
    if (sortConfig.key === key && sortConfig.direction === 'ascending') {
      direction = 'descending';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return <ArrowUpDown className="ml-2 h-4 w-4 opacity-50" />;
    if (sortConfig.direction === 'ascending') return <ArrowUp className="ml-2 h-4 w-4" />;
    return <ArrowDown className="ml-2 h-4 w-4" />;
  };


  if (loading || !isLoaded) {
    return <Loader text="Loading Quiz History..." />;
  }

  if (!isSignedIn) {
    return (
      <div className="p-8 text-center text-red-600">
        <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
        <p>Please ensure you are signed in to view your quiz history.</p>
      </div>
    );
  }

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="flex items-center space-x-3 mb-6">
        <History className="w-8 h-8 text-primary" />
        <h1 className="text-3xl font-extrabold tracking-tight">Quiz History</h1>
      </div>
      <p className="text-gray-500 mb-8">
        Review your past quiz attempts, scores, and detailed performance feedback.
      </p>

      {history.length === 0 ? (
        <div className="text-center p-12 border border-dashed rounded-xl bg-gray-50">
          <History className="w-10 h-10 text-gray-400 mx-auto mb-4" />
          <p className="text-xl font-semibold text-gray-700">No quiz attempts found yet.</p>
          <p className="text-sm text-gray-500 mt-2">Start a course and take a quiz to see your history here!</p>
        </div>
      ) : (
        <div className="border rounded-xl overflow-hidden shadow-lg bg-white">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-100 hover:bg-gray-100">
                <TableHead 
                    className="w-[50%] cursor-pointer"
                    onClick={() => requestSort('courseLayout')} // Sort by the field containing the title
                >
                    <Button variant="ghost" className="h-auto p-0 font-semibold text-gray-900 hover:bg-transparent">
                        Course Name
                        {getSortIcon('courseLayout')}
                    </Button>
                </TableHead>
                <TableHead className="text-center w-[15%]">Score</TableHead>
                <TableHead
                  className="text-right w-[25%] cursor-pointer"
                  onClick={() => requestSort('createdAt')}
                >
                  <Button variant="ghost" className="h-auto p-0 font-semibold text-gray-900 hover:bg-transparent">
                    Date Completed
                    {getSortIcon('createdAt')}
                  </Button>
                </TableHead>
                <TableHead className="text-center w-[10%]">Details</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sortedHistory.map((quiz) => {
                // Course Name now correctly displays the title
                const courseNameDisplay = getCourseTitle(quiz);

                return (
                  <TableRow key={quiz.id} className="hover:bg-gray-50 transition-colors">
                    <TableCell className="font-semibold text-gray-800">
                      {courseNameDisplay}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      <span className="text-lg font-bold text-primary">{quiz.score}</span> / {quiz.totalQuestions}
                    </TableCell>
                    <TableCell className="text-right text-sm text-gray-500">
                      {format(new Date(quiz.createdAt), 'MMM dd, yyyy h:mm a')}
                    </TableCell>
                    <TableCell className="text-center">
                       <Button
                          variant="outline"
                          size="icon"
                          onClick={() => handleViewDetails(quiz)}
                          title="View Quiz Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <QuizDetailsDialog
        isOpen={isModalOpen}
        onOpenChange={setIsModalOpen}
        quizData={selectedQuiz}
      />
    </div>
  );
};

export default QuizHistoryPage;