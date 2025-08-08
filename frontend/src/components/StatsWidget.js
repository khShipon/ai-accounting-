import React from 'react';
import { TrendingUp, TrendingDown, DollarSign, Activity, Users, FileText } from 'lucide-react';

const StatsWidget = ({ stats = {} }) => {
  const widgets = [
    {
      id: 'transactions',
      title: 'Total Transactions',
      value: stats.totalTransactions || 0,
      icon: Activity,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'from-blue-100 to-blue-200',
      change: '+12%',
      changeType: 'positive'
    },
    {
      id: 'revenue',
      title: 'Monthly Revenue',
      value: `$${(stats.monthlyRevenue || 0).toLocaleString()}`,
      icon: TrendingUp,
      color: 'from-green-500 to-green-600',
      bgColor: 'from-green-100 to-green-200',
      change: '+8.2%',
      changeType: 'positive'
    },
    {
      id: 'expenses',
      title: 'Monthly Expenses',
      value: `$${(stats.monthlyExpenses || 0).toLocaleString()}`,
      icon: TrendingDown,
      color: 'from-red-500 to-red-600',
      bgColor: 'from-red-100 to-red-200',
      change: '-3.1%',
      changeType: 'negative'
    },
    {
      id: 'profit',
      title: 'Net Profit',
      value: `$${((stats.monthlyRevenue || 0) - (stats.monthlyExpenses || 0)).toLocaleString()}`,
      icon: DollarSign,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'from-purple-100 to-purple-200',
      change: '+15.7%',
      changeType: 'positive'
    },
    {
      id: 'accounts',
      title: 'Active Accounts',
      value: stats.activeAccounts || 0,
      icon: FileText,
      color: 'from-indigo-500 to-indigo-600',
      bgColor: 'from-indigo-100 to-indigo-200',
      change: '+2',
      changeType: 'positive'
    },
    {
      id: 'users',
      title: 'Team Members',
      value: stats.teamMembers || 1,
      icon: Users,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'from-orange-100 to-orange-200',
      change: 'Active',
      changeType: 'neutral'
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {widgets.map((widget, index) => {
        const Icon = widget.icon;
        return (
          <div
            key={widget.id}
            className="card group hover:scale-105 transition-all duration-500 animate-float"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="card-content p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="space-y-1">
                  <p className="text-sm font-bold text-black">{widget.title}</p>
                  <p className="text-3xl font-black text-black">{widget.value}</p>
                </div>
                
                <div className={`p-4 bg-gradient-to-br ${widget.bgColor} rounded-2xl group-hover:scale-110 transition-transform duration-300`}>
                  <Icon className={`h-8 w-8 bg-gradient-to-r ${widget.color} bg-clip-text text-transparent`} />
                </div>
              </div>
              
              <div className="flex items-center justify-between">
                <div className={`flex items-center text-sm font-bold ${
                  widget.changeType === 'positive' ? 'text-green-600' :
                  widget.changeType === 'negative' ? 'text-red-600' : 'text-black'
                }`}>
                  {widget.changeType === 'positive' && <TrendingUp className="h-4 w-4 mr-1" />}
                  {widget.changeType === 'negative' && <TrendingDown className="h-4 w-4 mr-1" />}
                  <span>{widget.change}</span>
                </div>
                
                <div className="text-xs text-black font-medium">
                  vs last month
                </div>
              </div>
              
              {/* Progress bar */}
              <div className="mt-4 h-2 bg-gray-100 rounded-full overflow-hidden">
                <div 
                  className={`h-full bg-gradient-to-r ${widget.color} rounded-full transition-all duration-1000 ease-out`}
                  style={{ 
                    width: `${Math.min(100, Math.max(10, (typeof widget.value === 'string' ? 75 : widget.value / 10)))}%`,
                    animationDelay: `${index * 0.2}s`
                  }}
                ></div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};

export default StatsWidget;
