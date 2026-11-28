import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, X } from 'lucide-react';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ isOpen, onClose }) => {
  const [apiKey, setApiKey] = useState('');
  const [model, setModel] = useState('gpt-4o-mini');
  const [customEndpoint, setCustomEndpoint] = useState('');

  useEffect(() => {
    setApiKey(localStorage.getItem('ai_fanfic_apikey') || '');
    setModel(localStorage.getItem('ai_fanfic_model') || 'gpt-4o-mini');
    setCustomEndpoint(localStorage.getItem('ai_fanfic_endpoint') || '');
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem('ai_fanfic_apikey', apiKey);
    localStorage.setItem('ai_fanfic_model', model);
    localStorage.setItem('ai_fanfic_endpoint', customEndpoint);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
      <div className="bg-[#1e1e1e] border border-[#333] rounded-lg w-full max-w-md p-5 text-gray-200 shadow-xl">
        <div className="flex justify-between items-center mb-4 pb-2 border-b border-[#333]">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <SettingsIcon size={18} /> AI Settings & API Keys
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4 text-sm">
          <div>
            <label className="block text-gray-400 mb-1">API Key (OpenAI / OpenRouter / Compatible)</label>
            <input
              type="password"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              placeholder="sk-..."
              className="w-full p-2 rounded bg-[#121212] border border-[#333]"
            />
            <p className="text-xs text-gray-500 mt-1">Leave empty to use built-in free tier / demo mode if available.</p>
          </div>
          <div>
            <label className="block text-gray-400 mb-1">Model Name</label>
            <input
              type="text"
              value={model}
              onChange={(e) => setModel(e.target.value)}
              placeholder="gpt-4o-mini"
              className="w-full p-2 rounded bg-[#121212] border border-[#333]"
            />
          </div>
          <div>
            <label className="block text-gray-400 mb-1">Custom API Endpoint (Optional)</label>
            <input
              type="text"
              value={customEndpoint}
              onChange={(e) => setCustomEndpoint(e.target.value)}
              placeholder="https://api.openai.com/v1"
              className="w-full p-2 rounded bg-[#121212] border border-[#333]"
            />
          </div>
          <button
            onClick={handleSave}
            className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium transition"
          >
            Save Settings
          </button>
        </div>
      </div>
    </div>
  );
};
