
import { GoogleGenAI, Type } from "@google/genai";
import { AISuggestion, ResumeData } from "../types";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function generateBulletPoints(jobTitle: string, jobDescription: string, currentText: string = ''): Promise<string[]> {
  const ai = getAI();
  const prompt = `
    Job Title: ${jobTitle}
    Target Job Description: ${jobDescription}
    Current Content context: ${currentText}

    Task: Generate 4 high-impact, professional resume bullet points. 
    Use strong action verbs (e.g., 'Spearheaded', 'Orchestrated'), include metrics where possible, and align with JD keywords.
    Format the response as a JSON object with a key "bulletPoints" which is an array of strings.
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

export async function improveProjectDescription(projectName: string, description: string, jobDescription: string): Promise<string> {
  const ai = getAI();
  const prompt = `
    Project Name: ${projectName}
    Current Description: ${description}
    Target Job: ${jobDescription}
    Task: Rewrite this project description to be more professional and relevant to the target job. Focus on the 'Why' and 'Result'.
    Keep it concise (1-2 sentences).
  `;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt
    });
    return response.text?.trim() || description;
  } catch (e) {
    return description;
  }
}

export async function improveSummary(content: string, jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Current Professional Summary: ${content}
    Target Job Description: ${jobDescription}

    Task:
    1. Provide 2 professional rewrites tailored to the JD.
    2. Provide 2 specific actionable tips for keywords or tone.

    Format the response as a JSON object with a key "suggestions" which is an array of objects.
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

export async function improveSectionWithAction(sectionName: string, content: string, jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Section: ${sectionName}
    Target Job Description: ${jobDescription}
    Task: Provide 3 strategic suggestions to make this section stand out to recruiters.
    Format as JSON: {"suggestions": [{"text": "...", "type": "improvement", "category": "general"}]}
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
    return [];
  }
}

export async function suggestIndustryKeywords(jobDescription: string): Promise<AISuggestion[]> {
  const ai = getAI();
  const prompt = `
    Job Description: ${jobDescription}
    Task: Identify the top 10 most critical hard skills and technical keywords for ATS optimization.
    Format: {"suggestions": [{"text": "Skill", "type": "keyword", "targetValue": "Skill", "category": "general"}]}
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
    return JSON.parse(response.text || '{"suggestions": []}').suggestions;
  } catch (error) {
    return [];
  }
}
