// app/api/summarize-pdf/route.js
import { NextResponse } from 'next/server';
import { generatePdfNotesAiModel } from '@/configs/AiModel';

export async function POST(request) {
  try {
    const formData = await request.formData();
    const file = formData.get('file');

    if (!file) {
      return NextResponse.json({ error: "No file uploaded." }, { status: 400 });
    }

    if (file.type !== 'application/pdf') {
       return NextResponse.json({ error: "Invalid file type. Please upload a PDF." }, { status: 400 });
    }
    
    const notes = await generatePdfNotesAiModel(file);

    return NextResponse.json({ notes });

  } catch (error) {
    console.error('[PDF_SUMMARY_API_ERROR]', error);
    // Return a more specific error message to the client if possible
    return NextResponse.json({ error: "Internal Server Error. Check server logs for details." }, { status: 500 });
  }
}