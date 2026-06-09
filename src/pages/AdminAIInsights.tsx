import React, { useState, useEffect } from 'react';
import { Sparkles, AlertTriangle, TrendingUp, Info as InfoIcon, RefreshCw, CheckCircle } from 'lucide-react';

interface Insight {
  type: 'Opportunity' | 'Action Needed' | 'Info';
  title: string;
  description: string;
  actionLabel: string;
}

export default function AdminAIInsights() {
  const [insights, setInsights] = useState<Insight[]>([]);
  const [loading, setLoading] = useState(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  const fetchInsights = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ai/business-insights', { method: 'POST' });
      if (!res.ok) throw new Error('Failed to fetch insights');
      const data = await res.json();
      if (data.insights) {
        setInsights(data.insights);
        setLastRefreshed(new Date());
      }
    } catch (err) {
      console.error(err);
      alert('Unable to load AI Insights. Please ensure OpenAI API key is configured.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  const getSeverityIcon = (type: string) => {
    switch (type) {
      case 'Action Needed': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      case 'Opportunity': return <TrendingUp className="w-5 h-5 text-green-600" />;
      default: return <InfoIcon className="w-5 h-5 text-blue-600" />;
    }
  };

  const getSeverityBadgeClass = (type: string) => {
    switch (type) {
      case 'Action Needed': return 'bg-red-50 text-red-700 border-red-200';
      case 'Opportunity': return 'bg-green-50 text-green-700 border-green-200';
      default: return 'bg-blue-50 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-charcoal/10 pb-6">
        <div>
          <h1 className="font-serif text-3xl font-bold text-charcoal mb-2 flex items-center gap-3">
            <Sparkles className="w-8 h-8 text-burgundy" /> AI Business Intelligence
          </h1>
          <p className="text-sm font-semibold uppercase tracking-widest text-charcoal/50">
            Smart forecasting & automated recommendations
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          {lastRefreshed && (
            <span className="text-[10px] font-bold uppercase tracking-widest text-charcoal/40">
              Updated: {lastRefreshed.toLocaleTimeString()}
            </span>
          )}
          <button 
            onClick={fetchInsights} 
            disabled={loading}
            className="flex items-center gap-2 bg-charcoal text-white px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-burgundy transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh Insights
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 text-charcoal/40 space-y-4">
          <Sparkles className="w-12 h-12 animate-pulse text-burgundy" />
          <p className="text-sm font-bold uppercase tracking-widest">Analyzing your data...</p>
        </div>
      ) : insights.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {insights.map((insight, idx) => (
            <div key={idx} className="bg-white border border-charcoal/10 rounded-sm p-6 shadow-sm flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-4">
                   <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest border rounded-sm ${getSeverityBadgeClass(insight.type)}`}>
                     {getSeverityIcon(insight.type)}
                     {insight.type}
                   </div>
                   <button className="text-charcoal/20 hover:text-charcoal transition-colors p-1" title="Dismiss">
                     <CheckCircle className="w-5 h-5" />
                   </button>
                </div>
                <h3 className="font-serif text-xl font-bold text-charcoal mb-2">{insight.title}</h3>
                <p className="text-sm text-charcoal/70 leading-relaxed font-medium mb-6">
                  {insight.description}
                </p>
              </div>
              <div>
                {insight.actionLabel && (
                  <button className="w-full sm:w-auto inline-flex justify-center items-center gap-2 bg-burgundy/5 border border-burgundy/20 text-burgundy px-4 py-2 text-xs font-bold uppercase tracking-widest hover:bg-burgundy hover:text-white transition-colors">
                    {insight.actionLabel}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 text-charcoal/50">
          <p>No actionable insights at the moment. Click refresh to analyze recent data.</p>
        </div>
      )}
    </div>
  );
}
