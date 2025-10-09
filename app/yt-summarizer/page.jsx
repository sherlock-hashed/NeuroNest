// app/yt-summarizer/page.jsx
"use client";

import { useState } from "react";
import YouTubeSummarizer from "@/components/ui/YouTubeSummarizer";
import Head from "next/head";
import { Button } from "@/components/ui/button";

export default function YoutubeSummarizerPage() {
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSummarize = async (youtubeUrl) => {
    setLoading(true);
    setError("");
    setSummary("");

    try {
      const resp = await fetch("/api/summarize-youtube", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ youtubeUrl }),
      });

      const data = await resp.json();

      if (!resp.ok) {
        let errorMessage = data.error || "Unknown error occurred.";
        
        // Enhance error message for clarity
        if (errorMessage.includes("No transcript found") || errorMessage.includes("Transcript is too short")) {
             errorMessage = "⚠️ No Transcript: Failed to find or process a usable transcript in supported languages for this video.";
        }
        
        setError(errorMessage);
      } else {
        setSummary(data.notes || "");
      }
    } catch (e) {
      console.error("Error in UI fetch:", e);
      setError("Failed to contact server. Please check network connection or API Key status.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-black flex flex-col items-center">
      <Head>
        <title>YouTube Video Summarizer</title>
        <meta
          name="description"
          content="Generate detailed lecture notes from any YouTube video with Gemini 2.5 Flash."
        />
      </Head>

      {/* Hero Section */}
      <section className="w-full text-center py-16 px-4 border-b border-gray-200">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            📺 YouTube Lecture Notes Generator
          </h1>
          <p className="text-lg md:text-xl text-gray-700 mb-8">
            Instantly generate **detailed, structured lecture notes** from any YouTube video with captions. Powered by Gemini 2.5 Flash.
          </p>

          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600 mb-10">
            <li>⚡ Fast & Accurate</li>
            <li>🚀 Efficient Learning</li>
            <li>✍️ Structured Notes</li>
          </ul>

          <a href="#summarizer">
            {/* The issue is here: Replace the custom component with a standard element to avoid conflicts */}
            <button 
              className="text-white bg-black hover:bg-gray-900 px-6 py-3 text-sm rounded-md transition-colors"
            >
              Start Summarizing ↓
            </button>
          </a>
        </div>
      </section>

      {/* Summarizer Component */}
      <section id="summarizer" className="w-full max-w-3xl px-4 md:px-8 py-10">
        <YouTubeSummarizer
          onSummarize={handleSummarize}
          summary={summary}
          loading={loading}
          error={error}
        />
      </section>

      {/* Footer */}
      <footer className="w-full text-center py-8 text-sm text-gray-500 border-t border-gray-200">
        &copy; {new Date().getFullYear()} NeuroNest. All Rights Reserved.
      </footer>
    </main>
  );
}