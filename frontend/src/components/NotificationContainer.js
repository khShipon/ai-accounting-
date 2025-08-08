import React from 'react';
import { useTranslation } from 'react-i18next';
import { useNotification } from '../contexts/NotificationContext';
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Info, 
  X 
} from 'lucide-react';

const NotificationContainer = () => {
  const { t } = useTranslation();
  const { notifications, removeNotification } = useNotification();

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <XCircle className="w-5 h-5 text-red-600" />;
      case 'warning':
        return <AlertTriangle className="w-5 h-5 text-yellow-600" />;
      case 'info':
      default:
        return <Info className="w-5 h-5 text-blue-600" />;
    }
  };

  const getBackgroundColor = (type) => {
    switch (type) {
      case 'success':
        return 'glass-effect border-green-300/50 bg-green-100/20';
      case 'error':
        return 'glass-effect border-red-300/50 bg-red-100/20';
      case 'warning':
        return 'glass-effect border-yellow-300/50 bg-yellow-100/20';
      case 'info':
      default:
        return 'glass-effect border-blue-300/50 bg-blue-100/20';
    }
  };

  const getTextColor = (type) => {
    switch (type) {
      case 'success':
        return 'text-green-800';
      case 'error':
        return 'text-red-800';
      case 'warning':
        return 'text-yellow-800';
      case 'info':
      default:
        return 'text-blue-800';
    }
  };

  if (notifications.length === 0) {
    return null;
  }

  return (
    <div className="fixed top-6 right-6 z-50 space-y-3 max-w-sm">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`
            ${getBackgroundColor(notification.type)}
            ${getTextColor(notification.type)}
            border rounded-2xl p-5 shadow-2xl transform transition-all duration-500 ease-in-out backdrop-blur-xl
            animate-slide-in-right hover:scale-105
          `}
        >
          <div className="flex items-start">
            <div className="flex-shrink-0 mr-4 p-2 rounded-xl bg-white/20">
              {getIcon(notification.type)}
            </div>

            <div className="flex-1 min-w-0">
              {notification.title && (
                <h4 className="text-sm font-bold mb-2 leading-tight">
                  {notification.title}
                </h4>
              )}
              {notification.message && (
                <p className="text-sm leading-relaxed opacity-90">
                  {notification.message}
                </p>
              )}
            </div>

            <button
              onClick={() => removeNotification(notification.id)}
              className="flex-shrink-0 ml-3 p-2 rounded-xl hover:bg-white/20 transition-all duration-300 group"
            >
              <X className="w-4 h-4 group-hover:rotate-90 transition-transform duration-300" />
            </button>
          </div>

          {/* Progress bar for auto-dismiss */}
          <div className="mt-3 h-1 bg-white/20 rounded-full overflow-hidden">
            <div className="h-full bg-white/40 rounded-full animate-pulse"></div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default NotificationContainer;
