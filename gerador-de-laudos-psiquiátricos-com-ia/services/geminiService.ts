import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export const generateReportSection = async (prompt: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        systemInstruction: "Você é um assistente de redação para um psiquiatra. Sua tarefa é expandir os pontos fornecidos em um parágrafo bem-estruturado e formal, adequado para um laudo médico. Mantenha a linguagem técnica e objetiva.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error generating report section:", error);
    return "Ocorreu um erro ao gerar o texto. Por favor, tente novamente.";
  }
};

export const generateReportSummary = async (reportContent: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Com base no seguinte conteúdo de um laudo psiquiátrico, gere um parágrafo de resumo conciso e informativo que possa ser usado na seção de conclusão ou como uma visão geral rápida. \n\n${reportContent}`,
      config: {
        systemInstruction: "Você é um assistente de IA especializado em resumir documentos médicos para psiquiatras. Sua tarefa é criar um resumo claro e conciso, destacando os pontos-chave do laudo.",
      },
    });
    return response.text;
  } catch (error) {
    console.error("Error generating report summary:", error);
    return "Ocorreu um erro ao gerar o resumo. Por favor, tente novamente.";
  }
};


export const anonymizeText = async (text: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: text,
        config: {
          systemInstruction: "Você é um especialista em privacidade de dados. Analise o texto médico a seguir e substitua todas as informações de identificação pessoal (PII), como nomes, endereços, números de telefone, datas específicas, números de CPF, etc., por marcadores genéricos como [NOME_DO_PACIENTE], [DATA], [LOCAL], [CPF], [NOME_DO_MÉDICO]. Preserve o significado clínico e a estrutura do texto original."
        }
    });
    return response.text;
  } catch (error) {
    console.error("Error anonymizing text:", error);
    return "Ocorreu um erro ao anonimizar o texto. Por favor, tente novamente.";
  }
};