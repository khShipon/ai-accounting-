import React, { useState } from 'react';
import { Plus, Send, FileText, Users, Settings, X } from 'lucide-react';

const FloatingActionButton = ({ onAction }) => {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    {
      id: 'add-transaction',
      icon: Send,
      label: 'Add Transaction',
      color: 'from-blue-500 to-blue-600',
      description: 'Quick transaction entry'
    },
    {
      id: 'manual-journal',
      icon: FileText,
      label: 'Manual Journal',
      color: 'from-green-500 to-green-600',
      description: 'Create journal entry'
    },
    {
      id: 'invoice-generator',
      icon: FileText,
      label: 'Generate Invoice',
      color: 'from-purple-500 to-purple-600',
      description: 'Create new invoice'
    },
    {
      id: 'team-management',
      icon: Users,
      label: 'Team Management',
      color: 'from-orange-500 to-orange-600',
      description: 'Manage team members'
    }
  ];

  const handleActionClick = (actionId) => {
    onAction(actionId);
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-8 right-8 z-50">
      {/* Action Items */}
      {isOpen && (
        <div className="absolute bottom-20 right-0 space-y-3 animate-fade-in">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <div
                key={action.id}
                className="flex items-center space-x-3 animate-slide-in-right"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                {/* Action Label */}
                <div className="glass-effect border border-white/20 rounded-2xl px-4 py-2 backdrop-blur-xl">
                  <div className="text-right">
                    <div className="text-sm font-bold text-white">{action.label}</div>
                    <div className="text-xs text-white/70">{action.description}</div>
                  </div>
                </div>
                
                {/* Action Button */}
                <button
                  onClick={() => handleActionClick(action.id)}
                  className={`w-14 h-14 bg-gradient-to-r ${action.color} rounded-2xl flex items-center justify-center shadow-2xl hover:scale-110 transition-all duration-300 group animate-pulse-glow`}
                >
                  <Icon className="w-6 h-6 text-white group-hover:rotate-12 transition-transform duration-300" />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Main FAB */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center shadow-2xl hover:scale-110 transition-all duration-500 group animate-pulse-glow ${
          isOpen ? 'rotate-45' : 'rotate-0'
        }`}
      >
        {isOpen ? (
          <X className="w-8 h-8 text-white group-hover:rotate-90 transition-transform duration-300" />
        ) : (
          <Plus className="w-8 h-8 text-white group-hover:rotate-90 transition-transform duration-300" />
        )}
      </button>

      {/* Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm -z-10"
          onClick={() => setIsOpen(false)}
        />
      )}
    </div>
  );
};

export default FloatingActionButton;
