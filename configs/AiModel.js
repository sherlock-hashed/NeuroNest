// configs/AiModel.js
// Required dependencies:
// npm install @google/genai mime
// npm install -D @types/node

import { GoogleGenAI } from '@google/genai';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { AsyncCallbackSet } from 'next/dist/server/lib/async-callback-set';

const genAI = new GoogleGenerativeAI(
  process.env.NEXT_PUBLIC_GEMINI_API_KEY
);

/**
 * Generates course material using the Google Gemini AI model.
 */
async function courseOutlineAIModel(topic, courseType, difficultyLevel) {
  const ai = new GoogleGenAI({
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  });

  const tools = [{ googleSearch: {} }];

  const config = {
    thinkingConfig: {
      thinkingBudget: -1,
    },
    tools,
  };

  const model = 'gemini-2.5-flash';

  const prompt = `Generate comprehensive study material for the topic "${topic}", suitable for a ${difficultyLevel} level preparation. The goal is to create content that breaks down the concepts clearly and logically so that students can easily understand and retain the material for a ${courseType} format.

Format as a JSON object:

{
  "course_title": "string",
  "overview": "string",
  "sections": [
    {
      "title": "string",
      "content": "string",
      "key_points": ["string"],
      "questions": ["string", "string", "string"]
    }
  ]
}

Ensure valid JSON. Do not include any markdown or extra characters.`;

  const contents = [
    {
      role: 'user',
      parts: [{ text: prompt }],
    },
  ];

  try {
    const responseStream = await ai.models.generateContentStream({
      model,
      config,
      contents,
    });

    let completeResponse = '';
    for await (const chunk of responseStream) {
      completeResponse += chunk.text;
    }

    let jsonString = completeResponse.trim();
    const jsonMatch = jsonString.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
      jsonString = jsonMatch[1].trim();
    }

    const firstBrace = jsonString.indexOf('{');
    const lastBrace = jsonString.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1 && firstBrace < lastBrace) {
      jsonString = jsonString.substring(firstBrace, lastBrace + 1);
    }

    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error in generateCourseMaterial:", error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}

// configs/AiModel.js


/**
 * Generates structured, exam-ready HTML notes.
 */
export const generateNotesAiModel = async function (subject, chapters) {
  const ai = new GoogleGenAI({
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  });

  const tools = [{ googleSearch: {} }];

  const config = {
    thinkingConfig: {
      thinkingBudget: 0,
    },
    tools,
  };

  const model = "gemini-2.5-flash";

  const prompt = `
You are an expert in creating academic content.

Generate well-structured, exam-ready HTML notes for the subject: **"${subject}"**.
Format the output using clean semantic HTML (NO <html>, <head>, or <body> tags).
Use proper spacing, clear indentation, and semantic tags for accessibility and readability.

Use this format for each chapter:

<h1>Chapter Title</h1>
<h2>Introduction</h2>
<p>...</p>

<h2>Topics</h2>
<h3>Sub-topic Title</h3>
<p>Explanation</p>
<ul>
  <li>Bullet point if needed</li>
</ul>

<h2>Summary / Key Points</h2>
<ul>
  <li>...</li>
</ul>

<h2>Sample Questions</h2>
<h3>Short Answer Questions</h3>
<ol>
  <li>What is ...?</li>
</ol>

<h3>Long Answer Questions</h3>
<ol>
  <li>Explain the ...</li>
</ol>

<h3>MCQs</h3>
<ol>
  <li>Question? <br /><strong>Answer:</strong> Option B</li>
</ol>

Generate HTML for the following chapters:
${JSON.stringify(chapters)}

Only return raw HTML. Use proper spacing and semantic HTML structure.
`;

  const contents = [
    {
      role: "user",
      parts: [{ text: prompt }],
    },
  ];

  try {
    const responseStream = await ai.models.generateContentStream({
      model,
      config,
      contents,
    });

    let fullResponse = "";
    for await (const chunk of responseStream) {
      fullResponse += chunk.text;
    }

    return fullResponse;
  } catch (error) {
    console.error("Error generating notes:", error);
    throw new Error(`Failed to generate notes: ${error.message}`);
  }
};


/**
 * Generates up to 5 JSON-formatted flashcards using a dynamic prompt.
 * @param {string} prompt - Prompt describing the content to generate flashcards from.
 */
export async function generateStudyTypeContentAiModel(prompt) {
  const ai = new GoogleGenAI({
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  });

  const config = {
    thinkingConfig: {
      thinkingBudget: 0,
    },
  };

  const model = "gemini-2.5-flash";

  const contents = [
    {
      role: "user",
      parts: [{ text: prompt }],
    },
  ];

  try {
    const responseStream = await ai.models.generateContentStream({
      model,
      config,
      contents,
    });

    let fullResponse = '';
    for await (const chunk of responseStream) {
      fullResponse += chunk.text;
    }

    let jsonString = fullResponse.trim();
    const jsonMatch = jsonString.match(/```json\s*([\s\S]*?)\s*```/);
    if (jsonMatch && jsonMatch[1]) {
      jsonString = jsonMatch[1].trim();
    }

    const data = JSON.parse(jsonString);
    return data;
  } catch (error) {
    console.error("Error generating flashcards:", error.message);
    throw new Error(`Failed to generate flashcards: ${error.message}`);
  }
}

export async function generateQuizAiModel(prompt) {
  const ai = new GoogleGenAI({
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  });

  const config = {
    thinkingConfig: {
      thinkingBudget: 0,
    },
  };

  const model = 'gemini-2.5-flash';

  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: prompt,
        },
      ],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });

  let fullResponse = '';

  for await (const chunk of response) {
    fullResponse += chunk.text || '';
  }

  return fullResponse;
}

export async function generateQnAAiModel(prompt) {
  const ai = new GoogleGenAI({
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY,
  });

  const config = {
    thinkingConfig: {
      thinkingBudget: 0,
    },
  };

  const model = 'gemini-2.5-flash';

  const contents = [
    {
      role: 'user',
      parts: [
        {
          text: prompt,
        },
      ],
    },
  ];

  const response = await ai.models.generateContentStream({
    model,
    config,
    contents,
  });

  let fullResponse = '';

  for await (const chunk of response) {
    fullResponse += chunk.text || '';
  }

  return fullResponse;
}


/**
 * Converts a File object into a GoogleGenerativeAI.Part object for multimodal prompting.
 * @param {File} file - The file to convert.
 * @returns {Promise<object>} A promise that resolves to the Part object.
 */
async function fileToGenerativePart(file) {
  const base64EncodedData = Buffer.from(await file.arrayBuffer()).toString("base64");
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
}

/**
 * Generates detailed lecture notes from an uploaded PDF file using Gemini 1.5 Pro.
 * @param {File} pdfFile - The PDF file object from the request.
 * @returns {Promise<string>} A promise that resolves to the generated notes in Markdown format.
 */
export async function generatePdfNotesAiModel(pdfFile) {
  // Use the secure, server-side environment variable.
  const genAI = new GoogleGenerativeAI(process.env.NEXT_PUBLIC_GEMINI_API_KEY);
  
  // Use a model that supports multimodal input (image/pdf + text).
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
const prompt = `
You are an expert academic assistant specializing in content summarization and pedagogical structuring. Your task is to thoroughly analyze the provided PDF document and convert its content into a comprehensive, well-organized set of lecture notes.

Instructions for generating the lecture notes:

1. **Comprehensiveness**:
   - Include all **key concepts**, **definitions**, **formulas**, **theorems**, **examples**, and **illustrations** found in the document.
   - Preserve technical accuracy and ensure important contextual information is not omitted.

2. **Structure & Formatting (Markdown)**:
   - Organize content using proper Markdown formatting.
   - Use:
     - \`#\` for main topic headings
     - \`##\` for subtopics or sections
     - \`###\` for finer subdivisions
   - Use **bullet points** to list related ideas, steps in processes, components of a system, etc.
   - Use **bold** and *italic* text strategically for emphasis, definitions, and key terms.

3. **Clarity and Readability**:
   - Rephrase verbose or complex sections into clear, concise, and easy-to-understand language without losing depth.
   - Break down lengthy explanations into bullet points or numbered lists where applicable.

4. **Examples and Visual Elements**:
   - Clearly identify and format any **examples**, **case studies**, or **sample problems**.
   - If the document contains diagrams, graphs, or figures, describe them in words (if visual extraction is not possible).

5. **Code or Equations** (if present):
   - Format any code blocks using triple backticks (\\\`\\\`\\\`) and include syntax highlighting (e.g., \\\`\\\`\\\`python).
   - Present mathematical expressions using LaTeX syntax inside \`$\`...\`$\` or \`$$\`...\`$$\` for display equations.

6. **Conclusion**:
   - End the lecture notes with a well-written **summary** that encapsulates the main takeaways from the document.
   - Include any practical applications or suggested further readings if mentioned in the PDF.

7. **Consistency and Flow**:
   - Maintain a logical flow throughout the notes so that they can be read and understood sequentially.
   - Avoid skipping between unrelated topics; ensure transitions are smooth.

Your final output should be a standalone, Markdown-formatted set of lecture notes that can serve as a high-quality study or teaching resource.
`;
  try {
    const filePart = await fileToGenerativePart(pdfFile);
    const result = await model.generateContent([prompt, filePart]);
    const response = await result.response;
    const text = response.text();
    return text;
  } catch (error) {
    console.error("Error generating PDF notes:", error);
    throw new Error(`AI generation failed: ${error.message}`);
  }
}

/**
 * Generates AI-based feedback based on a prompt.
 * @param {string} prompt - The prompt to send to the AI model.
 * @returns {Promise<string>} A promise that resolves to the generated feedback text.
 */
export async function generateFeedbackAiModel(prompt) {
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Error generating AI feedback:", error);
    throw new Error(`AI feedback generation failed: ${error.message}`);
  }
}

export default courseOutlineAIModel; // Keep your default export if you have one