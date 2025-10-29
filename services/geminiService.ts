import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { AnalysisResult } from '../types';

if (!process.env.API_KEY) {
    throw new Error("API_KEY environment variable is not set.");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const analysisResponseSchema = {
    type: Type.OBJECT,
    properties: {
        executiveSummary: {
            type: Type.STRING,
            description: "A concise executive summary highlighting the top 3 actionable areas for improvement based on the data."
        },
        charts: {
            type: Type.ARRAY,
            description: "An array of 3-4 chart configurations for visualizing the data.",
            items: {
                type: Type.OBJECT,
                properties: {
                    title: { type: Type.STRING, description: "A descriptive title for the chart." },
                    type: { type: Type.STRING, description: "The type of chart. Suggested values: 'Bar', 'Line', 'Pie', 'Area'." },
                    data: {
                        type: Type.STRING,
                        description: "A JSON string representing the data for the chart, as an array of objects. Numerical values must be numbers, not strings. Example: '[{\"Category\":\"A\",\"Value\":10},{\"Category\":\"B\",\"Value\":20}]'"
                    },
                    keys: {
                        type: Type.OBJECT,
                        properties: {
                            xAxis: { type: Type.STRING, description: "The key in the data objects for the X-axis." },
                            yAxis: { type: Type.STRING, description: "Optional. The key in the data objects for the Y-axis." },
                            data: { type: Type.ARRAY, items: { type: Type.STRING }, description: "An array of keys in the data objects to be plotted." },
                            name: { type: Type.STRING, description: "For Pie charts, the key for the name/label of a slice." },
                            value: { type: Type.STRING, description: "For Pie charts, the key for the value of a slice." },
                        },
                        required: ["data"]
                    },
                    colors: {
                        type: Type.ARRAY,
                        description: "An array of hex color codes for the chart data series.",
                        items: { type: Type.STRING }
                    },
                },
                required: ["title", "type", "data", "keys", "colors"]
            }
        }
    },
    required: ["executiveSummary", "charts"]
};


export const analyzeDataAndSuggestVisuals = async (data: string): Promise<AnalysisResult> => {
    const prompt = `
        You are a world-class senior data analyst. Your task is to analyze the provided raw data, which may consist of one or more files in CSV or TSV format, and generate a comprehensive analysis report in JSON format.
        The data for each file is enclosed in markers like "### START OF FILE: filename.csv ###" and "### END OF FILE: filename.csv ###". You should analyze the data holistically, combining or comparing datasets as appropriate to derive meaningful insights.

        **Data:**
        \`\`\`
        ${data}
        \`\`\`

        **Instructions:**
        1.  Thoroughly analyze all the provided data to identify key trends, patterns, and outliers. If multiple files are present, consider relationships between them.
        2.  Write a concise but insightful **executive summary**. This summary must pinpoint the **top 3 actionable areas for improvement** derived from your holistic analysis.
        3.  Based on the data, suggest 3 to 4 distinct and appropriate chart visualizations (e.g., Bar, Line, Pie, Area charts).
        4.  For each chart, provide a descriptive title.
        5.  For each chart's 'data' field, provide a JSON **string** representing an array of objects. Ensure that all numerical values within this JSON string are actual numbers, not strings.
        6.  Specify the keys required to render each chart, including keys for axes and data series.
        7.  Provide an array of appealing hex color codes for each chart.
        8.  Your entire response must be a single, valid JSON object that strictly adheres to the provided schema. Do not include any text, markdown, or explanations outside of the JSON object.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-pro",
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: analysisResponseSchema,
                thinkingConfig: { thinkingBudget: 32768 }
            },
        });

        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);

        // Post-process the charts to parse the data string
        if (result.charts && Array.isArray(result.charts)) {
            result.charts.forEach((chart: any) => {
                if (typeof chart.data === 'string') {
                    try {
                        chart.data = JSON.parse(chart.data);
                    } catch (e) {
                        console.error(`Failed to parse chart data for "${chart.title}":`, e);
                        chart.data = []; // Prevent crashing the UI
                    }
                }
            });
        }
        
        return result as AnalysisResult;

    } catch (error) {
        console.error("Error analyzing data:", error);
        throw new Error("Failed to analyze data. Please check the data format and try again.");
    }
};

export const createChat = (): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        history: [
            {
                role: 'user',
                parts: [{ text: 'You are a helpful data analyst assistant. Answer questions about data analysis, visualizations, and business intelligence.' }],
            },
            {
                role: 'model',
                parts: [{ text: 'Of course! I\'m ready to help you with your data-related questions. How can I assist you today?' }],
            },
        ]
    });
};