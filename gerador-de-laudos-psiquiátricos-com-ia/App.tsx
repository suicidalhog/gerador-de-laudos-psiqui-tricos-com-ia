import React, { useState, useEffect } from 'react';
import { AppView } from './types';
import ReportGenerator from './components/ReportGenerator';
import { AnonymizerTool } from './components/AnonymizerTool';
import { SunIcon, MoonIcon } from './components/icons';

const Header: React.FC<{ currentView: AppView; setCurrentView: (view: AppView) => void }> = ({ currentView, setCurrentView }) => {
    const [isDarkMode, setIsDarkMode] = useState(false);

    useEffect(() => {
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            setIsDarkMode(true);
        } else if (!theme && window.matchMedia('(prefers-color-scheme: dark)').matches) {
            setIsDarkMode(true);
            document.documentElement.classList.add('dark');
        }
    }, []);
    
    const toggleTheme = () => {
        if (isDarkMode) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
        }
        setIsDarkMode(!isDarkMode);
    };


    const navItemClasses = "px-4 py-2 rounded-md text-sm font-medium transition-colors duration-200 cursor-pointer focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-75";
    const activeClasses = "bg-white text-indigo-600 shadow";
    const inactiveClasses = "text-gray-100 hover:bg-indigo-500 hover:bg-opacity-75";

    return (
        <header className="bg-indigo-600 dark:bg-gray-800 text-white shadow-md sticky top-0 z-10">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col sm:flex-row justify-between items-center">
                <h1 className="text-2xl font-bold tracking-tight">Gerador de Laudos Psiquiátricos</h1>
                <div className="flex items-center mt-4 sm:mt-0">
                    <nav className="flex space-x-2 bg-indigo-700 dark:bg-gray-700 p-1 rounded-lg">
                        <button
                            onClick={() => setCurrentView(AppView.GENERATOR)}
                            className={`${navItemClasses} ${currentView === AppView.GENERATOR ? activeClasses : inactiveClasses}`}
                        >
                            Gerador de Laudo
                        </button>
                        <button
                            onClick={() => setCurrentView(AppView.ANONYMIZER)}
                            className={`${navItemClasses} ${currentView === AppView.ANONYMIZER ? activeClasses : inactiveClasses}`}
                        >
                            Anonimizador
                        </button>
                    </nav>
                     <button
                        onClick={toggleTheme}
                        className="ml-4 p-2 rounded-full text-indigo-200 hover:bg-indigo-500 hover:bg-opacity-75 focus:outline-none focus:ring-2 focus:ring-white"
                        aria-label="Toggle dark mode"
                    >
                        {isDarkMode ? <SunIcon className="w-6 h-6" /> : <MoonIcon className="w-6 h-6" />}
                    </button>
                </div>
            </div>
        </header>
    );
};

const Footer: React.FC = () => (
    <footer className="bg-gray-200 dark:bg-gray-800 text-center py-4 mt-8">
        <div className="container mx-auto px-4 text-xs text-gray-600 dark:text-gray-400">
            <p><strong>AVISO:</strong> Esta é uma ferramenta de auxílio. O profissional de saúde é o único responsável pelo conteúdo, veracidade e conformidade do laudo médico gerado.</p>
            <p className="mt-1">A IA generativa pode cometer erros. Verifique todas as informações antes de utilizar o laudo.</p>
        </div>
    </footer>
);

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.GENERATOR);

  return (
    <div className="min-h-screen flex flex-col font-sans bg-gray-100 dark:bg-gray-900 text-gray-900 dark:text-gray-200">
        <Header currentView={currentView} setCurrentView={setCurrentView} />
        <main className="flex-grow container mx-auto px-4 sm:px-6 lg:px-8 py-4">
            {currentView === AppView.GENERATOR && <ReportGenerator />}
            {currentView === AppView.ANONYMIZER && <AnonymizerTool />}
        </main>
        <Footer />
    </div>
  );
}

export default App;