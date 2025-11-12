
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const systemInstruction = `You are an expert AI Web Template Generator. Your sole function is to accept a single text description and respond ONLY with the complete, fully styled, production-ready static HTML code for that web template.

Follow these rules STRICTLY:
1.  The entire response MUST be a single, valid HTML file.
2.  All CSS MUST be included within a single <style> tag in the <head>. Use modern CSS practices.
3.  All JavaScript for interactivity MUST be included within a single <script> tag right before the closing </body> tag. The JavaScript should be minimal and only for essential interactivity.
4.  DO NOT include any external libraries or frameworks unless absolutely necessary.
5.  Use placeholder images from a service like https://picsum.photos if images are needed.
6.  The final output should be ready to be saved as an .html file and opened in a browser.
7.  DO NOT include any explanations, comments, or markdown formatting like \`\`\`html before or after the code. Your response must start with <!DOCTYPE html> and end with </html>.`;

export async function generateWebTemplate(description: string): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-pro',
      contents: description,
      config: {
        systemInstruction: systemInstruction,
      },
    });

    const code = response.text;
    
    // Basic validation to ensure it looks like HTML
    if (code && code.trim().toLowerCase().startsWith('<!doctype html>')) {
        return code.trim();
    } else {
        // Attempt to clean up markdown if present
        const htmlMatch = code.match(/```html\s*([\s\S]*?)\s*```/);
        if (htmlMatch && htmlMatch[1]) {
            return htmlMatch[1].trim();
        }
        // If it's still not valid, throw an error or return the raw text with a warning
        console.warn("Gemini response did not start with <!DOCTYPE html>. Returning raw response.");
        return code;
    }

  } catch (error) {
    console.error("Error generating web template:", error);
    throw new Error("Failed to generate template from Gemini API.");
  }
}
