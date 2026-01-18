
import { AISuggestion, ResumeData } from "../types";

const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:5000';

export async function generateBulletPoints(jobTitle: string, jobDescription: string, currentText: string = ''): Promise<string[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/generate-bullets`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jobTitle,
        jobDescription,
        currentText,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to generate bullet points');
    }

    const data = await response.json();
    return data.bulletPoints || [];
  } catch (error) {
    console.error("AI Generation Error:", error);
    return [];
  }
}

export async function improveProjectDescription(projectName: string, description: string, jobDescription: string): Promise<string> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/improve-project`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        projectName,
        description,
        jobDescription,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to improve project description');
    }

    const data = await response.json();
    return data.improvedDescription || description;
  } catch (error) {
    console.error("Project Improvement Error:", error);
    return description;
  }
}

export async function improveSummary(content: string, jobDescription: string): Promise<AISuggestion[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/improve-summary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        jobDescription,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to improve summary');
    }

    const data = await response.json();
    return data.suggestions || [];
  } catch (error) {
    console.error("Summary Improvement Error:", error);
    return [];
  }
}

export async function improveSectionWithAction(sectionName: string, content: string, jobDescription: string): Promise<AISuggestion[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/improve-summary`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        content,
        jobDescription,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to improve section');
    }

    const data = await response.json();
    return data.suggestions || [];
  } catch (error) {
    console.error("Section Improvement Error:", error);
    return [];
  }
}

export async function suggestIndustryKeywords(jobDescription: string): Promise<AISuggestion[]> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/analyze-resume`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        resumeText: 'Keywords analysis',
        jobDescription,
      }),
    });

    if (!response.ok) {
      throw new Error('Failed to suggest keywords');
    }

    const data = await response.json();
    return data.recommendations?.map((rec: any) => ({
      text: rec.suggestion,
      type: 'keyword',
      category: rec.category,
    })) || [];
  } catch (error) {
    console.error("Keyword Suggestion Error:", error);
    return [];
  }
}
