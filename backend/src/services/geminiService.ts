import { GoogleGenAI, Type } from "@google/genai";
import { envConfig } from '../config/envConfig.ts';

// Initialize Gemini SDK with key from env configuration
const getAIInstance = () => {
  const apiKey = envConfig.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("WARNING: GEMINI_API_KEY is not defined in the environment. AI integrations will use fallback mock results.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const getCounselingSuggestion = async (
  question: string,
  student?: {
    name: string;
    riskLevel: string;
    attendanceRate: number;
    avgScore: number;
    attempts: number;
    feesDueDays: number;
  }
): Promise<string> => {
  const ai = getAIInstance();
  if (!ai) {
    return `[Mock AI Mode] Here is counseling advice for ${student ? student.name : "the student"}:
    1. Organize a parent-teacher meeting.
    2. Suggest tutorial sessions to boost the student's score (currently at ${student ? student.avgScore : "N/A"}/100).
    3. Ensure class attendance increases beyond the current ${student ? student.attendanceRate : "N/A"}%.`;
  }

  try {
    let prompt: string;

    if (student) {
      prompt = `
      You are an expert student counselor integrated into a school dashboard.
      A teacher/admin is asking for advice about a student who is at risk of dropping out.
      Your goal is to provide actionable, empathetic, and specific advice.

      Student Details:
      - Name: ${student.name}
      - Risk Level: ${student.riskLevel}
      - Attendance: ${student.attendanceRate}%
      - Average Score: ${student.avgScore}/100
      - Exam Attempts: ${student.attempts}
      - Days Fees are Due: ${student.feesDueDays} days

      The user's question is: "${question}"

      Based on the student's data and the question, provide a helpful and constructive response.
      Format your response in clear, easy-to-read markdown. Use lists for steps.
      `;
    } else {
      prompt = `
      You are an expert student counselor. A teacher is asking a general question about student counseling or intervention strategies.
      Your goal is to provide actionable, empathetic, and expert advice.

      The user's question is: "${question}"

      Provide a helpful and constructive response.
      Format your response in clear, easy-to-read markdown. Use lists for steps.
      `;
    }

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text || "Sorry, no counseling suggestions could be generated.";
  } catch (error) {
    console.error("Error getting counseling suggestion:", error);
    return "I encountered an error while generating suggestions. Please check the backend Gemini API key configurations.";
  }
};

export const generateStudentDataAI = async (
  teacherName: string,
  className: string
): Promise<any[]> => {
  const ai = getAIInstance();
  if (!ai) {
    // Return empty array to fall back to code-based mock generator
    return [];
  }

  try {
    const prompt = `
      Generate a list of 15 fictional students for teacher ${teacherName}'s Class ${className} dashboard.
      Each student must have:
      - name (common-sounding Indian name)
      - studentId (unique 3-digit string, e.g. "S101", "S102")
      - email (name-based)
      - parentContact (10-digit mobile number)
      - attendanceRate (0-100)
      - avgScore (0-100)
      - attempts (1-5)
      - feesDueDays (0-90)
      - riskLevel ('Low', 'Medium', 'High')
      - counselStatus ('Pending', 'Done')
      
      Make risk levels correspond logically to low scores and poor attendance.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              studentId: { type: Type.STRING },
              email: { type: Type.STRING },
              parentContact: { type: Type.STRING },
              attendanceRate: { type: Type.NUMBER },
              avgScore: { type: Type.NUMBER },
              attempts: { type: Type.NUMBER },
              feesDueDays: { type: Type.NUMBER },
              riskLevel: { type: Type.STRING },
              counselStatus: { type: Type.STRING },
            },
            required: [
              'name',
              'studentId',
              'email',
              'parentContact',
              'attendanceRate',
              'avgScore',
              'attempts',
              'feesDueDays',
              'riskLevel',
              'counselStatus',
            ],
          },
        },
      },
    });

    const jsonString = response.text?.trim() || "[]";
    return JSON.parse(jsonString);
  } catch (error) {
    console.error("Error generating student data via AI:", error);
    return [];
  }
};

export const getPredictionAI = async (
  attendanceRate: number,
  avgScore: number,
  feesDueDays: number
): Promise<{ chance: number; riskLevel: 'Low' | 'Medium' | 'High' }> => {
  const ai = getAIInstance();
  if (!ai) {
    // Local mathematical prediction logic fallback if API key is not present
    let chance = 0;
    if (attendanceRate < 75) chance += (75 - attendanceRate) * 1.5;
    if (avgScore < 50) chance += (50 - avgScore) * 1.2;
    if (feesDueDays > 15) chance += Math.min(feesDueDays, 60) * 0.5;
    
    chance = Math.min(Math.round(chance), 100);
    let riskLevel: 'Low' | 'Medium' | 'High' = 'Low';
    if (chance > 65) riskLevel = 'High';
    else if (chance >= 35) riskLevel = 'Medium';

    return { chance, riskLevel };
  }

  try {
    const prompt = `
      Act as an educational data scientist. Predict dropout probability for a student based on these metrics:
      - Attendance: ${attendanceRate}%
      - Average Grade Score: ${avgScore}/100
      - Fees Overdue: ${feesDueDays} days
      
      Output a 'chance' percentage (0-100) and 'riskLevel' ('Low', 'Medium', 'High').
      - High risk: > 65% chance
      - Medium risk: 35-65% chance
      - Low risk: < 35% chance
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            chance: { type: Type.NUMBER },
            riskLevel: { type: Type.STRING },
          },
          required: ['chance', 'riskLevel'],
        },
      },
    });

    const jsonString = response.text?.trim() || "{}";
    const res = JSON.parse(jsonString);
    
    // Ensure riskLevel is one of the valid enums
    let risk: 'Low' | 'Medium' | 'High' = 'Low';
    if (res.riskLevel === 'High' || res.chance > 65) risk = 'High';
    else if (res.riskLevel === 'Medium' || res.chance >= 35) risk = 'Medium';

    return {
      chance: typeof res.chance === 'number' ? res.chance : 50,
      riskLevel: risk,
    };
  } catch (error) {
    console.error("Error running prediction via AI:", error);
    // Simple logic fallback on service error
    let chance = 30;
    if (attendanceRate < 75) chance = 70;
    return { chance, riskLevel: chance > 65 ? 'High' : 'Low' };
  }
};
