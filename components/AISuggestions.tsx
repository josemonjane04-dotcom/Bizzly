
import React, { useState, useEffect, useCallback } from 'react';
import { getSalesSuggestions } from '../services/geminiService';
import type { Sale } from '../types';
import { LightBulbIcon } from './Icons';

interface AISuggestionsProps {
  sales: Sale[];
}

const AISuggestions: React.FC<AISuggestionsProps> = ({ sales }) => {
  const [suggestions, setSuggestions] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchSuggestions = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await getSalesSuggestions(sales);
      setSuggestions(result);
    } catch (err) {
      setError("Falha ao obter sugestões.");
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  }, [sales]);

  useEffect(() => {
    const handler = setTimeout(() => {
        fetchSuggestions();
    }, 1000);
    
    return () => {
      clearTimeout(handler);
    };
  }, [fetchSuggestions]);


  const renderContent = () => {
    if (isLoading) {
      return <div className="text-center text-gray-500 animate-pulse">A gerar sugestões inteligentes...</div>;
    }
    if (error) {
      return <div className="text-center text-red-500">{error}</div>;
    }
    const suggestionItems = suggestions.split('* ').filter(s => s.trim() !== '');
    return (
        <ul className="space-y-2 list-disc list-inside text-gray-700">
            {suggestionItems.map((item, index) => (
                <li key={index}>{item.trim()}</li>
            ))}
        </ul>
    );
  };

  return (
    <div className="bg-white p-6 rounded-xl shadow-md">
      <div className="flex items-center mb-4">
        <LightBulbIcon className="h-6 w-6 text-yellow-500 mr-3" />
        <h3 className="text-xl font-bold text-gray-800">Sugestões Automáticas para Aumentar Vendas</h3>
      </div>
      <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200 min-h-[100px] flex items-center justify-center">
        {renderContent()}
      </div>
    </div>
  );
};

export default AISuggestions;
