import { Student } from "../types";

export const getStudentInsights = async (students: Student[]): Promise<string> => {
  try {
    const response = await fetch("/api/gemini/insights", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ students })
    });

    if (!response.ok) {
      const errData = await response.json();
      return errData.error || "An error occurred while analyzing student data.";
    }

    const data = await response.json();
    return data.insights || "Sorry, no analysis is available right now.";
  } catch (error) {
    console.error("Gemini API Client Error:", error);
    return "An error occurred while analyzing student data. Please check that the server is running.";
  }
};
