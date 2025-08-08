import React from 'react';
import { Brain, Loader2 } from 'lucide-react';

const LoadingSpinner = ({ message = "Loading...", fullScreen = false }) => {
  if (fullScreen) {
    return (
      <div className="fixed inset-0 gradient-bg flex items-center justify-center z-50">
        <div className="text-center">
          {/* Animated Logo */}
          <div className="relative mb-8">
            <div className="w-20 h-20 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center animate-pulse-glow mx-auto">
              <Brain className="w-12 h-12 text-white animate-float" />
            </div>
            <div className="absolute inset-0 w-20 h-20 border-4 border-white/30 rounded-3xl animate-spin mx-auto"></div>
          </div>
          
          {/* Loading Text */}
          <h2 className="text-2xl font-bold text-white mb-4">AI Accounting Guru</h2>
          <p className="text-white/80 text-lg mb-6">{message}</p>
          
          {/* Progress Dots */}
          <div className="flex justify-center space-x-2">
            <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce"></div>
            <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-3 h-3 bg-white/60 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center py-12">
      <div className="text-center">
        <div className="relative mb-4">
          <Loader2 className="w-8 h-8 text-blue-600 animate-spin mx-auto" />
        </div>
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );
};

export default LoadingSpinner;
