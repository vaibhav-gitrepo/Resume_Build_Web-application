
import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion, ResumeData } from "../types";

// Fixed: Obtain the API key exclusively from process.env.API_KEY using named parameter initialization
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateBulletPoints(jobTitle: string, jobDescription: string, currentText: string = ''): Promise<string[]> {
  const ai = getAI();
  const prompt = `
    Job Title: ${jobTitle}
    Job Description: ${jobDescription}
    Current Content: ${currentText}

    Task: Generate 4 high-impact, professional resume bullet points for this role. 
    Use strong action verbs, focus on measurable results, and align with the job description keywords.
    Format the response as a JSON object with a key "bulletPoints" which is an array of strings.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Added responseSchema as the recommended way to handle structured output
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            bulletPoints: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["bulletPoints"]
        }
      }
    });

    const data = JSON.parse(response.text || '{"bulletPoints": []}');
    return data.bulletPoints;
  } catch (error) {
    console.error("AI Generation Error:", error);
    return [];
  }
}

export async function improveSummary(content: string, jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Current Professional Summary: ${content}
    Target Job Description: ${jobDescription}

    Task:
    1. Provide 2 distinct professional rewrites (replacements) tailored to the JD.
    2. Provide 3 specific actionable tips to improve the user's summary.

    Format the response as a JSON object with a key "suggestions" which is an array of objects.
    Each object has:
    - "text": The rewrite text OR the tip description.
    - "type": "replacement" (for rewrites) or "tip" (for actionable advice).
    - "targetValue": The actual text for replacement (only for type "replacement").
    - "category": "rewrites" or "tips".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Added responseSchema for better reliability
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  targetValue: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ["text", "type", "category"]
              }
            }
          },
          required: ["suggestions"]
        }
      }
    });

    const data = JSON.parse(response.text || '{"suggestions": []}');
    return data.suggestions;
  } catch (error) {
    console.error("Summary Improvement Error:", error);
    return [];
  }
}

export async function getOverallFeedback(data: ResumeData, jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Review the entire resume for a candidate named ${data.personalInfo.fullName}.
    Target Job: ${jobDescription}
    Resume Data: ${JSON.stringify(data)}

    Provide 5 high-level strategic suggestions to improve the overall resume's effectiveness for this specific job.
    Focus on formatting, keyword density, and overall impact.
    Format as a JSON object with a key "suggestions" which is an array of objects: {"text": "Suggestion text", "type": "improvement", "category": "general"}.
  `;

  try {
    const response = await ai.models.generateContent({
      // Upgraded to gemini-3-pro-preview for complex reasoning task (overall audit)
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Added responseSchema
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ["text", "type", "category"]
              }
            }
          },
          required: ["suggestions"]
        }
      }
    });
    const parsed = JSON.parse(response.text || '{"suggestions": []}');
    return parsed.suggestions;
  } catch (error) {
    console.error("Overall Review Error:", error);
    return [];
  }
}

export async function improveSectionWithAction(sectionName: string, content: string, jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Section: ${sectionName}
    Current Content: ${content}
    Target Job Description: ${jobDescription}

    Task: Provide 3-4 specific suggestions to improve this section. 
    Format as a JSON object with a key "suggestions" which is an array of objects.
    Each object has:
    - "text": The descriptive tip or rewritten text.
    - "type": "improvement" or "replacement".
    - "targetValue": (Optional) Applied text.
    - "category": "general".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        // Added required responseSchema for improveSectionWithAction
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  targetValue: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ["text", "type", "category"]
              }
            }
          },
          required: ["suggestions"]
        }
      }
    });

    const data = JSON.parse(response.text || '{"suggestions": []}');
    return data.suggestions;
  } catch (error) {
    console.error("Section Improvement Error:", error);
    return [];
  }
}

export async function suggestIndustryKeywords(jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Job Description: ${jobDescription}
    Task: Extract 10-12 critical technical and professional skills from this job description that are essential for ATS optimization.
    Format: {"suggestions": [{"text": "Skill Name", "type": "keyword", "targetValue": "Skill Name", "category": "general"}]}.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { 
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestions: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING },
                  type: { type: Type.STRING },
                  targetValue: { type: Type.STRING },
                  category: { type: Type.STRING }
                },
                required: ["text", "type", "targetValue"]
              }
            }
          },
          required: ["suggestions"]
        }
      }
    });
    const data = JSON.parse(response.text || '{"suggestions": []}');
    return data.suggestions;
  } catch (error) {
    console.error("Keyword Suggestion Error:", error);
    return [];
  }
}
