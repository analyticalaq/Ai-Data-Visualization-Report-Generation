
import React from 'react';
import type { AnalysisResult } from '../types';
import ChartCard from './ChartCard';

interface DashboardProps {
  analysisResult: AnalysisResult | null;
  isLoading: boolean;
  error: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ analysisResult, isLoading, error }) => {
  if (isLoading) {
    return (
      <div className="mt-6 flex flex-col items-center justify-center p-8 bg-slate-800 rounded-lg shadow-lg">
        <svg className="animate-spin h-12 w-12 text-cyan-400" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
        </svg>
        <p className="mt-4 text-lg text-slate-300">AI is analyzing your data...</p>
        <p className="text-sm text-slate-400">This may take a moment for complex datasets.</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="mt-6 p-6 bg-red-900/20 border border-red-500 rounded-lg shadow-lg text-center">
        <h3 className="text-xl font-bold text-red-400">Analysis Failed</h3>
        <p className="text-red-300 mt-2">{error}</p>
      </div>
    );
  }

  if (!analysisResult) {
    return (
        <div className="mt-6 p-8 bg-slate-800 rounded-lg shadow-lg text-center">
            <h3 className="text-xl font-bold text-slate-300">Welcome to the AI Data Dashboard</h3>
            <p className="text-slate-400 mt-2">Paste your data above and click "Generate Dashboard" to see the magic happen.</p>
        </div>
    );
  }

  return (
    <div className="mt-6 space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-4 text-cyan-400">Executive Summary</h2>
        <div className="bg-slate-800 p-6 rounded-lg shadow-lg">
          <p className="text-slate-300 whitespace-pre-wrap leading-relaxed">{analysisResult.executiveSummary}</p>
        </div>
      </div>
      <div>
        <h2 className="text-2xl font-bold mb-4 text-cyan-400">Visualizations</h2>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {analysisResult.charts.map((config, index) => (
            <ChartCard key={index} config={config} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
