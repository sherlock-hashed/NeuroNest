// components/ui/PDFSummarizer.jsx
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Loader2, FileText, UploadCloud, Terminal } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm'; // 👈 Import the remark-gfm plugin
import '@/app/styles/markdown.css';

export default function PDFSummarizer() {
  const [file, setFile] = useState(null);
  const [fileName, setFileName] = useState('');
  const [lectureNotes, setLectureNotes] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleFileChange = (event) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'application/pdf') {
      setFile(selectedFile);
      setFileName(selectedFile.name);
      setError('');
      setLectureNotes('');
    } else {
      setFile(null);
      setFileName('');
      setError('Please select a valid PDF file.');
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!file) {
      setError('Please select a file to summarize.');
      return;
    }

    setIsLoading(true);
    setError('');
    setLectureNotes('');

    const formData = new FormData();
    formData.append('file', file);

    try {
      const response = await fetch('/api/summarize-pdf', {
        method: 'POST',
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Something went wrong on the server.');
      }

      setLectureNotes(data.notes);

    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">PDF Upload</CardTitle>
          <CardDescription>Select a document to generate your notes.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="pdf-upload">Upload PDF File</Label>
              <Input id="pdf-upload" type="file" accept="application/pdf" onChange={handleFileChange} className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20 cursor-pointer" />
              {fileName && <p className="text-sm text-muted-foreground flex items-center pt-2"><FileText className="h-4 w-4 mr-2 flex-shrink-0" />{fileName}</p>}
            </div>

            <Button type="submit" disabled={isLoading || !file} className="w-full">
              {isLoading ? (
                <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Generating Notes...</>
              ) : (
                <><UploadCloud className="mr-2 h-4 w-4" />Generate Lecture Notes</>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
          <Alert variant="destructive" className="mt-6">
             <Terminal className="h-4 w-4" />
             <AlertTitle>Error</AlertTitle>
             <AlertDescription>{error}</AlertDescription>
         </Alert>
      )}

      {lectureNotes && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Generated Lecture Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="prose dark:prose-invert max-w-none">
              {/* 👈 Add remarkPlugins here */}
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{lectureNotes}</ReactMarkdown>
            </div>
          </CardContent>
        </Card>
      )}
    </>
  );
}