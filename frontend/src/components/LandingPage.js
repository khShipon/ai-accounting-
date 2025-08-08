import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Brain,
  BarChart3,
  Globe,
  Zap,
  Users,
  ArrowRight,
  CheckCircle,
  Star
} from 'lucide-react';

const LandingPage = ({ onGetStarted }) => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'bn' : 'en';
    i18n.changeLanguage(newLang);
  };

  const features = [
    {
      icon: Brain,
      title: t('aiPowered'),
      description: t('aiDescription')
    },
    {
      icon: BarChart3,
      title: t('realTimeReports'),
      description: t('reportsDescription')
    },
    {
      icon: Globe,
      title: t('multiLanguage'),
      description: t('languageDescription')
    }
  ];

  const benefits = [
    "Automated transaction categorization",
    "Real-time financial insights",
    "Multi-currency support",
    "Secure cloud storage",
    "Professional PDF reports",
    "24/7 AI assistance"
  ];

  return (
    <div className="min-h-screen gradient-bg relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-white/10 rounded-full animate-float"></div>
        <div className="absolute top-40 -left-40 w-60 h-60 bg-white/5 rounded-full animate-float" style={{animationDelay: '1s'}}></div>
        <div className="absolute bottom-40 right-20 w-40 h-40 bg-white/10 rounded-full animate-float" style={{animationDelay: '2s'}}></div>
      </div>

      {/* Enhanced Header */}
      <header className="relative z-10 glass-effect border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center animate-pulse-glow">
                <Brain className="w-7 h-7 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-white">
                {t('welcomeTitle')}
              </h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <button
                onClick={toggleLanguage}
                className="px-4 py-2 text-sm font-medium text-white/80 hover:text-white glass-effect rounded-xl transition-all duration-300 hover:scale-105"
              >
                {i18n.language === 'en' ? '🇧🇩 বাংলা' : '🇺🇸 English'}
              </button>
              <button
                onClick={onGetStarted}
                className="px-8 py-3 bg-white/20 backdrop-blur-md text-white rounded-2xl hover:bg-white/30 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl font-semibold flex items-center group"
              >
                {t('getStarted')}
                <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Enhanced Hero Section */}
      <section className="relative py-32 overflow-hidden">
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="mb-8">
              <span className="inline-flex items-center px-4 py-2 rounded-full text-sm font-medium bg-white/20 text-white backdrop-blur-md">
                <Zap className="w-4 h-4 mr-2" />
                AI-Powered Accounting Solution
              </span>
            </div>

            <h1 className="text-6xl md:text-8xl font-bold text-white mb-8 animate-float">
              <span className="block">Smart</span>
              <span className="block bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                Accounting
              </span>
              <span className="block">Made Simple</span>
            </h1>

            <p className="text-xl md:text-2xl text-white/90 mb-6 max-w-4xl mx-auto leading-relaxed">
              {t('welcomeSubtitle')}
            </p>
            <p className="text-lg text-white/70 mb-16 max-w-3xl mx-auto">
              {t('welcomeDescription')}
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center items-center">
              <button
                onClick={onGetStarted}
                className="group px-12 py-5 bg-white text-gray-900 rounded-2xl hover:bg-gray-50 transition-all duration-300 transform hover:scale-105 hover:shadow-2xl flex items-center space-x-3 text-xl font-bold animate-pulse-glow"
              >
                <Zap className="w-6 h-6 text-yellow-500" />
                <span>{t('getStarted')}</span>
                <ArrowRight className="w-6 h-6 group-hover:translate-x-2 transition-transform duration-300" />
              </button>
              <button className="px-10 py-4 glass-effect border-2 border-white/30 text-white rounded-2xl hover:bg-white/20 transition-all duration-300 text-lg font-semibold backdrop-blur-md">
                <span className="flex items-center">
                  <Brain className="w-5 h-5 mr-2" />
                  {t('learnMore')}
                </span>
              </button>
            </div>

            {/* Stats */}
            <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
              <div className="text-center glass-effect rounded-2xl p-6">
                <div className="text-3xl font-bold text-white mb-2">10,000+</div>
                <div className="text-white/70">Transactions Processed</div>
              </div>
              <div className="text-center glass-effect rounded-2xl p-6">
                <div className="text-3xl font-bold text-white mb-2">99.9%</div>
                <div className="text-white/70">Accuracy Rate</div>
              </div>
              <div className="text-center glass-effect rounded-2xl p-6">
                <div className="text-3xl font-bold text-white mb-2">24/7</div>
                <div className="text-white/70">AI Support</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gradient-to-br from-slate-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">{t('features')}</h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Powerful features designed to revolutionize your accounting workflow
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group p-8 rounded-2xl bg-white border border-slate-200 hover:border-blue-300 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <feature.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">{feature.title}</h3>
                <p className="text-gray-600 leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-20 bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                Why Choose AI Accounting Guru?
              </h2>
              <p className="text-xl text-gray-600 mb-8">
                Experience the future of accounting with our intelligent platform that adapts to your business needs.
              </p>
              
              <div className="space-y-4">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <CheckCircle className="w-6 h-6 text-green-500 flex-shrink-0" />
                    <span className="text-gray-700 text-lg">{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="relative">
              <div className="bg-white rounded-2xl shadow-2xl p-8 transform rotate-3 hover:rotate-0 transition-transform duration-300">
                <div className="flex items-center space-x-2 mb-6">
                  <div className="flex space-x-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <span className="text-gray-600 font-medium">5.0 Rating</span>
                </div>
                <blockquote className="text-gray-700 text-lg italic mb-4">
                  "AI Accounting Guru transformed our financial management. The natural language processing is incredible!"
                </blockquote>
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">Sarah Johnson</div>
                    <div className="text-gray-600">CFO, TechCorp</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Accounting?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of businesses already using AI Accounting Guru to streamline their financial operations.
          </p>
          <button
            onClick={onGetStarted}
            className="group px-10 py-4 bg-white text-blue-600 rounded-xl hover:bg-slate-50 transition-all duration-200 transform hover:scale-105 flex items-center space-x-2 text-lg font-bold mx-auto shadow-lg hover:shadow-xl"
          >
            <span>{t('getStarted')} - It's Free!</span>
            <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="flex items-center justify-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-cyan-600 rounded-lg flex items-center justify-center">
                <Brain className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold">{t('welcomeTitle')}</h3>
            </div>
            <p className="text-gray-400 mb-4">
              Intelligent accounting made simple for businesses worldwide.
            </p>
            <p className="text-gray-500 text-sm">
              © 2024 AI Accounting Guru. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
