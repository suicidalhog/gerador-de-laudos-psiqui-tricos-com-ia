import React, { useState } from 'react';
import { anonymizeText } from '../services/geminiService';
import { SparklesIcon } from './icons';

export const AnonymizerTool: React.FC = () => {
  const [inputText, setInputText] = useState('');
  const [anonymizedText, setAnonymizedText] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleAnonymize = async () => {
    if (!inputText.trim()) return;
    setIsLoading(true);
    const result = await anonymizeText(inputText);
    setAnonymizedText(result);
    setIsLoading(false);
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-5xl mx-auto my-8">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-200">Ferramenta de Anonimização de Texto</h2>
        <p className="text-gray-600 dark:text-gray-400 mt-2">
          Cole o texto do laudo abaixo para remover informações de identificação pessoal (PII).
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="inputText" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Texto Original
          </label>
          <textarea
            id="inputText"
            rows={15}
            className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Cole o texto aqui..."
          />
        </div>
        <div>
          <label htmlFor="anonymizedText" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            Texto Anonimizado
          </label>
          <div className="relative w-full h-full">
            <textarea
              id="anonymizedText"
              rows={15}
              className="w-full h-full p-3 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 shadow-sm focus:ring-indigo-500 focus:border-indigo-500 transition duration-150 text-gray-900 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500"
              value={anonymizedText}
              readOnly
              placeholder="O resultado aparecerá aqui..."
            />
             {isLoading && (
              <div className="absolute inset-0 bg-white dark:bg-gray-800 bg-opacity-75 dark:bg-opacity-75 flex items-center justify-center rounded-md">
                <div className="flex items-center space-x-2 text-gray-600 dark:text-gray-300">
                    <svg className="animate-spin h-5 w-5 text-indigo-600 dark:text-indigo-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    <span>Anonimizando...</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
      <div className="mt-6 flex flex-col items-center">
        <button
          onClick={handleAnonymize}
          disabled={isLoading || !inputText}
          className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-300 dark:disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors"
        >
          <SparklesIcon className="w-5 h-5 mr-2" />
          {isLoading ? 'Processando...' : 'Anonimizar com IA'}
        </button>
        <div className="mt-4 p-4 bg-yellow-100 dark:bg-yellow-900 border-l-4 border-yellow-500 dark:border-yellow-600 text-yellow-800 dark:text-yellow-200 rounded-r-lg max-w-2xl text-center">
            <p className="font-bold">Atenção!</p>
            <p className="text-sm">A anonimização por IA é uma ferramenta de auxílio. Revise cuidadosamente o texto gerado para garantir que todas as informações sensíveis foram removidas antes de qualquer uso.</p>
        </div>
      </div>
    </div>
  );
};