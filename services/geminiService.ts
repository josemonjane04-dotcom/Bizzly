
import { GoogleGenAI } from "@google/genai";
import type { Sale } from '../types';

export const getSalesSuggestions = async (sales: Sale[]): Promise<string> => {
  if (!process.env.API_KEY) {
    console.error("API_KEY for Gemini is not set.");
    return "A chave de API do Gemini não está configurada. Por favor, configure a variável de ambiente API_KEY.";
  }

  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const totalEarnings = sales.reduce((acc, sale) => acc + sale.amount, 0);
    const numberOfSales = sales.length;
    const averageSale = numberOfSales > 0 ? totalEarnings / numberOfSales : 0;
    const recentDescriptions = sales
      .slice(-5)
      .map(s => s.description)
      .filter(Boolean)
      .join(', ');

    const prompt = `
      Aja como um consultor de negócios especialista para uma pequena empresa em Moçambique.
      Com base nos seguintes dados de vendas, forneça 3 sugestões curtas, diretas e práticas para aumentar as vendas.
      Responda em Português de Moçambique. Formate a sua resposta como uma lista com marcadores (usando '* ').

      Dados de Vendas Atuais:
      - Ganhos totais no mês: ${totalEarnings.toFixed(2)} MZN
      - Número de vendas: ${numberOfSales}
      - Valor médio por venda: ${averageSale.toFixed(2)} MZN
      - Descrições de vendas recentes: ${recentDescriptions || 'Nenhuma'}

      As sugestões devem ser realistas para o contexto moçambicano.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    return response.text;

  } catch (error) {
    console.error("Error fetching suggestions from Gemini API:", error);
    return "Ocorreu um erro ao gerar sugestões. Por favor, tente novamente mais tarde.";
  }
};
