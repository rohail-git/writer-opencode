import React, { useState } from 'react';
import { BookOpen, FileText, Tag, Wrench, Settings as SettingsIcon, ChevronDown, ChevronUp } from 'lucide-react';

interface DrawerProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  defaultOpen?: boolean;
}

export const Drawer: React.FC<DrawerProps> = ({ title, icon, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="w-full bg-[#1e1e1e] border border-[#333] rounded shadow-md mb-2 overflow-hidden">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3 py-2 bg-[#252525] hover:bg-[#2d2d2d] transition text-sm font-medium text-gray-200"
      >
        <span className="flex items-center gap-2">
          {icon}
          {title}
        </span>
        {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
      </button>
      {isOpen && <div className="p-3 border-t border-[#333] text-sm text-gray-300">{children}</div>}
    </div>
  );
};
