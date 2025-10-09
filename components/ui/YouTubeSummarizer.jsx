// components/ui/YouTubeSummarizer.jsx

"use client";

import { useState } from "react";
import { Button } from "./button"; // Assuming a Button component
import { Input } from "./input"; // Assuming an Input component
// Assuming this is installed: npm install @radix-ui/react-icons
import { ReloadIcon } from "@radix-ui/react-icons"; 

// Simple Markdown Renderer (using basic formatting, requires utility styles like 'prose')
function MarkdownRenderer({ content }) {
  const lines = content.split('\n');
  return (
    <div className="prose prose-sm max-w-none text-left space-y-3 p-4 bg-gray-50 rounded-lg border border-gray-200">
      {lines.map((line, index) => {
        if (line.trim().startsWith('###')) {
             return <h3 key={index} className="text-lg font-semibold mt-3">{line.substring(3).trim()}</h3>;
        }
        if (line.trim().startsWith('##')) {
            return <h2 key={index} className="text-xl font-semibold mt-4 mb-2 border-b pb-1">{line.substring(2).trim()}</h2>;
        }
        if (line.trim().startsWith('#')) {
            return <h1 key={index} className="text-2xl font-bold mt-6 mb-3">{line.substring(1).trim()}</h1>;
        }
        if (line.trim().startsWith('- ') || line.trim().startsWith('* ')) {
          return <li key={index} className="ml-5 list-disc text-gray-700">{line.substring(2)}</li>;
        }
        
        // Basic bold/italic/link handling (needs more robust library for production)
        let formattedLine = line.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        formattedLine = formattedLine.replace(/\*(.*?)\*/g, '<em>$1</em>');
        
        return <p key={index} dangerouslySetInnerHTML={{ __html: formattedLine || '<br/>' }} className="text-gray-700 leading-relaxed"></p>;
      })}
    </div>
  );
}


export default function YouTubeSummarizer({ onSummarize, summary, loading, error }) {
  const [url, setUrl] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (url.trim()) {
      onSummarize(url.trim());
    }
  };

  return (
    <div className="flex flex-col items-center">
      <form onSubmit={handleSubmit} className="w-full flex flex-col md:flex-row gap-3 mb-8">
        <Input
          type="url"
          placeholder="Enter YouTube Video URL"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          required
          className="flex-grow p-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-black focus:border-black"
        />
        <Button
          type="submit"
          disabled={loading || !url.trim()}
          className="bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800 transition-colors flex items-center justify-center"
        >
          {loading ? (
            <>
              <ReloadIcon className="mr-2 h-4 w-4 animate-spin" /> 
              Generating Notes...
            </>
          ) : (
            "Generate Lecture Notes"
          )}
        </Button>
      </form>

      {/* Error Message Display */}
      {error && (
        <div className="w-full p-4 mb-6 text-red-700 bg-red-100 border border-red-300 rounded-md text-center">
          {error}
        </div>
      )}

      {/* Summary Output */}
      {summary && !loading && (
        <div className="w-full mt-4">
          <h2 className="text-2xl font-bold mb-4 text-left">Detailed AI Generated Notes 📝</h2>
          <MarkdownRenderer content={summary} />
        </div>
      )}
      
      {/* Initial Prompt */}
      {!loading && !error && !summary && (
        <div className="w-full p-8 text-gray-500 bg-gray-100 border border-gray-200 rounded-lg text-center">
            Paste a YouTube URL and click "Generate Lecture Notes". We attempt multiple languages to ensure a summary!
        </div>
      )}
    </div>
  );
}