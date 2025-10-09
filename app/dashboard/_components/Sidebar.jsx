"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  LayoutDashboard,
  Shield,
  Plus,
  FileText,
  Youtube,
  History, // <-- IMPORT History ICON
} from "lucide-react";
import Image from "next/image";
import { Progress } from "@/components/ui/progress";
import CourseCountContext from "@/app/_context/CourseCountContext";
import { useContext, useEffect, useState } from "react";
import { useUser } from "@clerk/nextjs";
import axios from "axios";

const Sidebar = ({ onLinkClick }) => {
  const path = usePathname();
  const { totalCourse = 0, setTotalCourse } = useContext(CourseCountContext) || {};
  const { isSignedIn } = useUser();
  const [userDetail, setUserDetail] = useState({ isMember: false, totalCourses: 0 });

  useEffect(() => {
    if (!isSignedIn) return;
    (async () => {
      try {
        const res = await axios.get("/api/user-info");
        setUserDetail(res.data);
        setTotalCourse(res.data.totalCourses);
      } catch (err) {
        console.error("Error fetching user info", err);
      }
    })();
  }, [isSignedIn, setTotalCourse]);

  const MenuList = [
    { name: "Dashboard", icon: LayoutDashboard, path: "/dashboard" },
    { name: "Quiz History", icon: History, path: "/dashboard/quiz-history" }, // <-- NEW MENU ITEM
    { name: "PDF Summarizer", icon: FileText, path: "/pdf-summarizer" },
    { name: "YT Summarizer", icon: Youtube, path: "/yt-summarizer" },
    { name: "Upgrade", icon: Shield, path: "/dashboard/upgrade" },
  ];

  const handleLinkClick = () => {
    if (onLinkClick) onLinkClick();
  };

  return (
    <div className="h-screen flex flex-col p-6 bg-white text-black shadow-lg md:shadow-none">
      {/* Logo Section */}
      <div className="flex items-center gap-3 mb-10">
        <Image src="/logo4.svg" alt="logo" width={40} height={40} />
        <h1 className="text-2xl font-bold">NeuroNest</h1>
      </div>

      {/* Create Button */}
      <Link href="/create" onClick={handleLinkClick}>
        <Button
          className="w-full mb-6 bg-black text-white hover:bg-gray-800 transition-colors"
          disabled={!userDetail.isMember && totalCourse >= 7}
        >
          <Plus className="w-4 h-4 mr-2 stroke-white" />
          {userDetail.isMember
            ? "Create New"
            : totalCourse >= 7
            ? "Limit Reached"
            : "Create New"}
        </Button>
      </Link>

      {/* Menu Links */}
      <nav className="space-y-1 flex-1 overflow-y-auto">
        {MenuList.map((item, idx) => {
          const isActive = path === item.path;
          return (
            <Link href={item.path} key={idx} onClick={handleLinkClick}>
              <div
                className={`flex items-center gap-3 p-3 rounded-md transition-all cursor-pointer ${
                  isActive
                    ? "bg-gray-200 font-semibold"
                    : "hover:bg-gray-100"
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>

      {/* Course Info / Footer */}
      <div className="mt-10 pt-4 border-t border-gray-200 sticky bottom-0 bg-white">
        {userDetail.isMember ? (
          <div className="border bg-green-100 p-4 rounded-md">
            <p className="text-sm font-semibold text-green-800">
              Pro Member: Unlimited Courses
            </p>
          </div>
        ) : (
          <div className="border bg-gray-100 p-4 rounded-md">
            <p className="text-sm mb-1">
              Remaining courses: {7 - totalCourse}
            </p>
            <Progress value={(totalCourse / 7) * 100} />
            <p className="text-xs mt-1">{totalCourse} of 7 used</p>
            <Link href="/dashboard/upgrade">
              <span className="text-xs text-black hover:underline mt-2 inline-block">
                Upgrade Plan
              </span>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;