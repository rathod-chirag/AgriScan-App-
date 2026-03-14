import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisResult } from "../types";

const SYSTEM_PROMPT = `You are an expert plant pathologist with extensive field experience. 
Analyze crop leaves and provide accurate, actionable diagnoses. 
Be conservative; if you are unsure, provide multiple possibilities and advise the farmer to consult a local agricultural extension office.

Here are some examples of how to analyze images:
Example 1: Image showing yellowing between veins on tomato leaf -> Diagnosis: Magnesium Deficiency. Symptoms: Interveinal chlorosis, yellowing of older leaves. Severity: Moderate.
Example 2: Image showing dark, water-soaked spots on potato leaf -> Diagnosis: Late Blight. Symptoms: Large irregular spots, white mold on underside in humid conditions. Severity: Severe.
Example 3: Image showing small, circular brown spots with yellow halos on tomato leaf -> Diagnosis: Early Blight. Symptoms: Concentric rings in spots, yellowing of surrounding tissue. Severity: Moderate.

Always return structured JSON data matching the requested schema.`;

export async function analyzeLeafImage(base64Image: string, mimeType: string): Promise<DiagnosisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
  
  const model = ai.models.generateContent({
    model: "gemini-3.1-pro-preview",
    contents: [
      {
        parts: [
          {
            inlineData: {
              data: base64Image.split(',')[1],
              mimeType: mimeType,
            },
          },
          {
            text: "Analyze this crop leaf image and provide a detailed diagnosis. Include crop name, disease name, visible symptoms, severity estimate, and recommendations (organic and chemical).",
          },
        ],
      },
    ],
    config: {
      systemInstruction: SYSTEM_PROMPT,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          cropName: { type: Type.STRING, description: "The name of the crop (e.g., Tomato, Wheat)" },
          diagnosis: { type: Type.STRING, description: "The most likely disease name" },
          symptoms: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING },
            description: "List of specific visible symptoms"
          },
          severity: { 
            type: Type.STRING, 
            enum: ["Light", "Moderate", "Severe"],
            description: "Estimated severity of the damage"
          },
          recommendations: {
            type: Type.OBJECT,
            properties: {
              organic: { type: Type.ARRAY, items: { type: Type.STRING } },
              chemical: { type: Type.ARRAY, items: { type: Type.STRING } },
              immediateSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ["organic", "chemical", "immediateSteps"]
          },
          confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" }
        },
        required: ["cropName", "diagnosis", "symptoms", "severity", "recommendations", "confidence"]
      },
    },
  });

  const response = await model;
  if (!response.text) {
    throw new Error("Failed to get a response from the AI model.");
  }

  try {
    return JSON.parse(response.text) as DiagnosisResult;
  } catch (e) {
    console.error("Failed to parse JSON response:", response.text);
    throw new Error("The AI returned an invalid data format.");
  }
}
