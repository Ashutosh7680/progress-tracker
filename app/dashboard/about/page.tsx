'use client';

import { Info, Zap, Target, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="p-4 max-w-md mx-auto pt-4">
      <div className="flex items-center gap-2 mb-6">
        <Info className="w-6 h-6 text-indigo-400" />
        <h1 className="text-2xl font-bold text-white">About Us</h1>
      </div>

      {/* Mission */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-4">
        <div className="flex items-start gap-3">
          <Target className="w-5 h-5 text-blue-400 flex-shrink-0 mt-1" />
          <div>
            <h2 className="font-semibold text-white mb-2">Our Mission</h2>
            <p className="text-sm text-slate-300">
              To empower students with AI-driven insights about their academic performance and provide personalized guidance for success.
            </p>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-4">
        <div className="flex items-start gap-3">
          <Zap className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-1" />
          <div>
            <h2 className="font-semibold text-white mb-2">Key Features</h2>
            <ul className="text-sm text-slate-300 space-y-1">
              <li>• Performance Prediction using ML</li>
              <li>• Real-time Attendance Tracking</li>
              <li>• Marks Analytics & Visualization</li>
              <li>• AI Study Companion Chatbot</li>
              <li>• Calendar & Timetable Management</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Team */}
      <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-6 mb-4">
        <div className="flex items-start gap-3">
          <Users className="w-5 h-5 text-purple-400 flex-shrink-0 mt-1" />
          <div>
            <h2 className="font-semibold text-white mb-2">Built For Students</h2>
            <p className="text-sm text-slate-300">
              Progress Track is designed and developed to help students track their academic journey and make informed decisions about their studies.
            </p>
          </div>
        </div>
      </div>

      {/* Tech Stack */}
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-slate-300 mb-3">Technology</h3>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-slate-800/50 border border-slate-700 rounded p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">Frontend</div>
            <div className="text-sm font-semibold text-white">Next.js 16</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">Backend</div>
            <div className="text-sm font-semibold text-white">Flask</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">Database</div>
            <div className="text-sm font-semibold text-white">SQLite</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded p-3 text-center">
            <div className="text-xs text-slate-400 mb-1">ML Model</div>
            <div className="text-sm font-semibold text-white">Random Forest</div>
          </div>
        </div>
      </div>

      {/* Version */}
      <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-lg p-4 text-center">
        <p className="text-sm text-slate-400">Progress Track</p>
        <p className="text-xs text-slate-500 mt-1">Version 1.0.0</p>
        <p className="text-xs text-slate-600 mt-2">
          Student Performance Prediction System with AI Chatbot
        </p>
      </div>
    </div>
  );
}
