
import React, { useState, useCallback } from 'react';
import { generateWebTemplate } from './services/geminiService';
import Header from './components/Header';
import CodeDisplay from './components/CodeDisplay';
import PreviewWindow from './components/PreviewWindow';
import Spinner from './components/Spinner';

type Tab = 'preview' | 'code';

function App() {
  const [prompt, setPrompt] = useState<string>('');
  const [generatedCode, setGeneratedCode] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<Tab>('preview');

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setGeneratedCode('');

    try {
      const code = await generateWebTemplate(prompt);
      setGeneratedCode(code);
      setActiveTab('preview');
    } catch (err) {
      setError(err instanceof Error ? `An error occurred: ${err.message}` : 'An unknown error occurred.');
    } finally {
      setIsLoading(false);
    }
  }, [prompt, isLoading]);

  const WelcomePlaceholder: React.FC = () => (
    <div className="flex flex-col items-center justify-center h-full text-center text-slate-500 p-8">
      <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
      <h2 className="text-xl font-semibold text-slate-400">Your Generated Website Will Appear Here</h2>
      <p className="mt-2">Describe the website you want to create in the panel on the left and click "Generate".</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 font-sans">
      <Header />
      <main className="flex flex-col lg:flex-row h-[calc(100vh-64px)]">
        {/* Control Panel */}
        <div className="w-full lg:w-1/3 xl:w-1/4 p-4 lg:p-6 border-r border-slate-800 flex flex-col bg-slate-900/70 backdrop-blur-sm">
          <div className="flex-grow flex flex-col">
            <h2 className="text-lg font-semibold text-sky-400">Describe Your Website</h2>
            <p className="text-sm text-slate-400 mt-1 mb-4">Be as descriptive as you like. Mention colors, layout, content, and style.</p>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A modern landing page for a new coffee shop called 'The Grind'. Use a dark theme with brown and cream accents. Include a hero section with a call-to-action, an 'About Us' section, and a simple contact form."
              className="w-full flex-grow p-3 bg-slate-800 border border-slate-700 rounded-md focus:ring-2 focus:ring-sky-500 focus:outline-none transition-all duration-300 text-slate-300 resize-none"
              disabled={isLoading}
            />
          </div>
          <div className="mt-4">
             {error && <p className="text-sm text-red-400 mb-2">{error}</p>}
            <button
              onClick={handleGenerate}
              disabled={isLoading || !prompt.trim()}
              className="w-full bg-sky-600 text-white font-bold py-3 px-4 rounded-md hover:bg-sky-700 disabled:bg-slate-700 disabled:cursor-not-allowed transition-all duration-300 flex items-center justify-center"
            >
              {isLoading ? (
                <>
                  <Spinner />
                  Generating...
                </>
              ) : (
                'Generate Website'
              )}
            </button>
          </div>
        </div>

        {/* Output Panel */}
        <div className="w-full lg:w-2/3 xl:w-3/4 flex flex-col bg-slate-950">
          {!generatedCode ? (
            <WelcomePlaceholder />
          ) : (
            <>
              <div className="flex-shrink-0 p-2 border-b border-slate-800 bg-slate-900">
                <div className="flex space-x-2">
                  <button
                    onClick={() => setActiveTab('preview')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                      activeTab === 'preview' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    Preview
                  </button>
                  <button
                    onClick={() => setActiveTab('code')}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-colors duration-200 ${
                      activeTab === 'code' ? 'bg-sky-600 text-white' : 'text-slate-400 hover:bg-slate-800'
                    }`}
                  >
                    Code
                  </button>
                </div>
              </div>
              <div className="flex-grow overflow-auto">
                {activeTab === 'preview' ? (
                  <PreviewWindow htmlContent={generatedCode} />
                ) : (
                  <CodeDisplay code={generatedCode} />
                )}
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
