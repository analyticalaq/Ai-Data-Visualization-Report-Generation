
import React, { useState, useEffect, useCallback } from 'react';
import { analyzeDataAndSuggestVisuals, createChat } from './services/geminiService';
import DataInput from './components/DataInput';
import Dashboard from './components/Dashboard';
import ChatWindow from './components/ChatWindow';
import type { AnalysisResult, ChatMessage } from './types';
import type { Chat } from '@google/genai';


function App() {
  // Dashboard State
  const [rawData, setRawData] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Chat State
  const [chat, setChat] = useState<Chat | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isChatLoading, setIsChatLoading] = useState<boolean>(false);

  useEffect(() => {
    const chatInstance = createChat();
    setChat(chatInstance);
    // Don't display the initial system prompt history in the UI
    setChatHistory([]); 
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAnalyze = useCallback(async () => {
    if (!rawData.trim()) return;
    setIsAnalyzing(true);
    setError(null);
    setAnalysisResult(null);

    try {
      const result = await analyzeDataAndSuggestVisuals(rawData);
      setAnalysisResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unknown error occurred.');
    } finally {
      setIsAnalyzing(false);
    }
  }, [rawData]);

  const handleSendMessage = useCallback(async (message: string) => {
    if (!chat) return;
    setIsChatLoading(true);

    const userMessage: ChatMessage = { role: 'user', parts: [{ text: message }] };
    setChatHistory(prev => [...prev, userMessage]);

    try {
      const stream = await chat.sendMessageStream({ message });
      let modelResponse = '';
      
      // Use a temporary state to build the streaming response for the UI
      setChatHistory(prev => [...prev, { role: 'model', parts: [{ text: '' }] }]);

      for await (const chunk of stream) {
        modelResponse += chunk.text;
        setChatHistory(prev => {
            const newHistory = [...prev];
            newHistory[newHistory.length - 1].parts[0].text = modelResponse;
            return newHistory;
        });
      }
    } catch (err) {
      console.error(err);
      const errorMessage: ChatMessage = { role: 'model', parts: [{ text: "Sorry, I encountered an error. Please try again." }] };
      setChatHistory(prev => [...prev, errorMessage]);
    } finally {
      setIsChatLoading(false);
    }
  }, [chat]);


  return (
    <div className="flex h-screen bg-slate-900 font-sans">
      <main className="flex-1 p-6 overflow-y-auto">
        <header className="mb-6">
          <h1 className="text-4xl font-extrabold text-white tracking-tight">
            AI Data Visualization Dashboard
          </h1>
          <p className="text-slate-400 mt-2">
            Transform raw data into an interactive dashboard with AI-powered insights and visualizations.
          </p>
        </header>
        <DataInput rawData={rawData} setRawData={setRawData} onAnalyze={handleAnalyze} isLoading={isAnalyzing} />
        <Dashboard analysisResult={analysisResult} isLoading={isAnalyzing} error={error} />
      </main>
      <aside className="w-full max-w-md hidden lg:block">
        <ChatWindow messages={chatHistory} onSendMessage={handleSendMessage} isLoading={isChatLoading} />
      </aside>
    </div>
  );
}

export default App;
