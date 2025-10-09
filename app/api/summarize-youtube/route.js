// app/api/summarize-youtube/route.js
import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

/**
 * Extracts the 11-character YouTube video ID from a URL.
 */
function extractYouTubeVideoId(url) {
  const regex = /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|embed|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?/\s]{11})/i;
  const match = url.match(regex);
  return match ? match[1] : null;
}

/**
 * Attempts to fetch the transcript, trying common languages if the default fails.
 */
async function fetchRobustTranscript(videoId) {
    const { YoutubeTranscript } = await import('youtube-transcript');
    
    // 1. Try default language (usually English)
    try {
        const segments = await YoutubeTranscript.fetchTranscript(videoId);
        return segments.map(t => t.text).join(' ');
    } catch (e) {
        console.warn(`[TRANSCRIPT_ATTEMPT_1_FAILED] Trying secondary languages. Error: ${e.message}`);
    }

    // 2. Try English explicitly
    try {
        const segments = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'en' });
        return segments.map(t => t.text).join(' ');
    } catch (e) {
        console.warn(`[TRANSCRIPT_ATTEMPT_2_FAILED] Trying Hindi. Error: ${e.message}`);
    }

    // 3. Try Hindi explicitly (common for educational content)
    try {
        const segments = await YoutubeTranscript.fetchTranscript(videoId, { lang: 'hi' });
        return segments.map(t => t.text).join(' ');
    } catch (e) {
        console.warn(`[TRANSCRIPT_ATTEMPT_3_FAILED] All attempts failed.`);
        throw new Error("No usable transcript found in supported languages.");
    }
}


export async function POST(request) {
  let youtubeUrl;
  let videoId;
  let transcriptText = '';

  try {
    const body = await request.json();
    youtubeUrl = body.youtubeUrl;
    
    if (!youtubeUrl) {
      return NextResponse.json({ error: 'No YouTube URL provided.' }, { status: 400 });
    }

    videoId = extractYouTubeVideoId(youtubeUrl);
    if (!videoId) {
      return NextResponse.json({ error: 'Invalid YouTube URL.' }, { status: 400 });
    }

    // --- Core Logic: Fetch Transcript Robustly ---
    try {
        transcriptText = await fetchRobustTranscript(videoId);
    } catch (transcriptError) {
        // This is the common error the user sees
        return NextResponse.json(
          { error: 'No transcript found. The video may not contain captions or supported transcripts in available languages.' },
          { status: 404 }
        );
    }

    if (!transcriptText || transcriptText.length < 50) {
      return NextResponse.json(
        { error: 'Transcript is too short or empty. Cannot generate meaningful notes.' },
        { status: 404 }
      );
    }
    // --- End Core Logic ---


    // Build Gemini prompt
    const prompt = `
You are an expert academic assistant with advanced skills in content summarization, organization, and note creation. Your task is to analyze the provided YouTube video transcript and transform it into a set of **comprehensive, well-structured, and standalone lecture notes**.

### Your Output Must:

1. **Capture All Key Information**:
    - Include all essential concepts, definitions, principles, arguments, and illustrative examples.

2. **Follow This Markdown-Based Structure**:
    - Use **#** for main topics.
    - Use **##** for subtopics or major ideas.
    - Use **bold** for important terms.
    - Use bullet points (•) for lists.

3. **Conclude with a Summary**:
    - Add a concise **Conclusion** section that highlights the main takeaways.

---

### YouTube Video Transcript:

---

${transcriptText}

---

🔁 Now convert the above transcript into a standalone, clearly formatted, and student-friendly Markdown lecture note document.
`;

    // Call Gemini API
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const notes = response.text;

    return NextResponse.json({ notes });
  } catch (error) {
    console.error('[YOUTUBE_SUMMARY_API_ERROR]', error);
    
    // Return a generic error for server/Gemini failures
    return NextResponse.json(
      { error: 'Internal Server Error. Failed to generate summary. Check API Key or server logs.' },
      { status: 500 }
    );
  }
}