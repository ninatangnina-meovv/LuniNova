import { GoogleGenAI, Type, Schema } from "@google/genai";
import { GenerationStyle } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Response schema for the text backstory generation
const backstorySchema: Schema = {
  type: Type.OBJECT,
  properties: {
    name: {
      type: Type.STRING,
      description: "A creative name variant for COBOB (e.g. Commander COBOB).",
    },
    role: {
      type: Type.STRING,
      description: "The character's job title within Luminova Fireworks & Drones.",
    },
    backstory: {
      type: Type.STRING,
      description: "A short, engaging paragraph about this character's personality and how they help with fireworks or drones.",
    },
  },
  required: ["name", "role", "backstory"],
};

export const generateBackstory = async (style: GenerationStyle): Promise<{ name: string; role: string; backstory: string }> => {
  try {
    const prompt = `
      Create a lore profile for a mascot character named "COBOB".
      The company is "Luminova", a high-tech Fireworks and Drone show service.
      The current theme/variation is: ${style}.
      
      The character is generally a red, devil-like but cute creature.
      Be creative, funny, and professional.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: backstorySchema,
      },
    });

    const text = response.text;
    if (!text) throw new Error("No text returned from Gemini");
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating backstory:", error);
    // Fallback if AI fails
    return {
      name: `COBOB - ${style}`,
      role: "Mascot",
      backstory: "A generated variation of the Luminova mascot."
    };
  }
};

export const generateVariantImage = async (
  imageBase64: string,
  style: GenerationStyle,
  customPrompt: string
): Promise<string> => {
  
  // Clean base64 string if it has the header
  const cleanBase64 = imageBase64.replace(/^data:image\/(png|jpg|jpeg|webp);base64,/, "");

  let prompt = `This is COBOB, the red mascot for Luminova Fireworks & Drones. 
  Create a new high-quality 3D render variation of this character based on the input image.
  
  Style Requirements: ${style}.
  ${customPrompt ? `Additional details: ${customPrompt}` : ''}
  
  Maintain the core identity: Red glossy body, yellow horns, cute aesthetic.
  Ensure the background is clean or thematic but doesn't obscure the character.
  High fidelity, octane render, 4k.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png",
              data: cleanBase64,
            },
          },
          {
            text: prompt,
          },
        ],
      },
      // We don't use imageConfig for 2.5-flash-image usually, but we rely on the prompt for aspect ratio.
    });

    // Extract image from response
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData && part.inlineData.data) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    
    throw new Error("No image generated.");
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};
