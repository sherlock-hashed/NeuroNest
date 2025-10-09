"use client";

import PDFSummarizer from "@/components/ui/PDFSummarizer";
import { Button } from "@/components/ui/button";

export default function PdfSummarizerPage() {
  return (
    <main className="min-h-screen bg-white text-black flex flex-col items-center">
      {/* Hero Section */}
      <section className="w-full text-center py-16 px-4 border-b border-gray-200">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            📄 AI-Powered PDF Summarizer
          </h1>
          <p className="text-lg md:text-xl text-gray-700 mb-8">
            Instantly generate detailed notes from any PDF file.
            Powered by Gemini 1.5 Pro – perfect for students, researchers, and professionals.
          </p>

          <ul className="flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-gray-600 mb-10">
            <li>⚡ Fast & Accurate</li>
            <li>🔒 Privacy-First</li>
            <li>🎓 Academic Ready</li>
          </ul>

          <a href="#summarizer">
            <Button className="text-white bg-black hover:bg-gray-900 px-6 py-3 text-sm rounded-md">
              Try it now
            </Button>
          </a>
        </div>
      </section>

      {/* Summarizer Component */}
      <section id="summarizer" className="w-full max-w-3xl px-4 md:px-8 py-10">
        <PDFSummarizer />
      </section>

      {/* Footer */}
      <footer className="w-full text-center py-8 text-sm text-gray-500 border-t border-gray-200">
        &copy; {new Date().getFullYear()} NeuroNest. All Rights Reserved.
      </footer>
    </main>
  );
}
