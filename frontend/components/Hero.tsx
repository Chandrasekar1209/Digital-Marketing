'use client';

import Link from 'next/link';
import { ArrowRight, BarChart3, Zap, Shield } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50 to-white dark:from-slate-950 dark:to-slate-900 pt-20 pb-32">
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-96 h-96 bg-blue-100 dark:bg-blue-900/20 rounded-full blur-3xl opacity-50 -translate-x-1/2 -translate-y-1/2"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-100 dark:bg-purple-900/20 rounded-full blur-3xl opacity-50 translate-x-1/2 translate-y-1/2"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          {/* Left content */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-block">
                <span className="px-4 py-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-full text-sm font-semibold">
                  ✨ Daily Social Reports
                </span>
              </div>
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 dark:text-white leading-tight">
                Track Your Social Media{' '}
                <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Performance
                </span>
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-300 leading-relaxed">
                Get comprehensive daily reports of your social media performance across all platforms. Make data-driven decisions and optimize your strategy in real-time.
              </p>
            </div>

            {/* Features list */}
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <BarChart3 className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700 dark:text-gray-300">Real-time analytics and insights</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <Zap className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700 dark:text-gray-300">Automated daily report delivery</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex-shrink-0 w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <Shield className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700 dark:text-gray-300">Secure and private data storage</span>
              </div>
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <Link href="/signup">
                <button className="group px-8 py-4 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold transition-all duration-200 flex items-center gap-2 w-full sm:w-auto justify-center">
                  Get Started
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </Link>
              <Link href="/login">
                <button className="px-8 py-4 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-white rounded-lg font-semibold transition-all duration-200 w-full sm:w-auto">
                  Sign In
                </button>
              </Link>
            </div>
          </div>

          {/* Right illustration */}
          <div className="relative h-96 md:h-full">
            <div className="absolute inset-0 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-2xl blur-2xl"></div>
            <div className="relative bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-2xl border border-gray-200 dark:border-gray-700">
              {/* Mock chart */}
              <div className="space-y-4">
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-3/4"></div>
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <div className="flex-1 h-24 bg-blue-200 dark:bg-blue-900/30 rounded flex items-end justify-center pb-2">
                      <div className="w-full h-3/4 bg-blue-500 rounded"></div>
                    </div>
                    <div className="flex-1 h-24 bg-blue-200 dark:bg-blue-900/30 rounded flex items-end justify-center pb-2">
                      <div className="w-full h-1/2 bg-blue-500 rounded"></div>
                    </div>
                    <div className="flex-1 h-24 bg-blue-200 dark:bg-blue-900/30 rounded flex items-end justify-center pb-2">
                      <div className="w-full h-4/5 bg-blue-500 rounded"></div>
                    </div>
                    <div className="flex-1 h-24 bg-blue-200 dark:bg-blue-900/30 rounded flex items-end justify-center pb-2">
                      <div className="w-full h-2/3 bg-blue-500 rounded"></div>
                    </div>
                  </div>
                </div>
                <div className="pt-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Engagement Rate</span>
                    <span className="font-semibold text-gray-900 dark:text-white">+24%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Followers Growth</span>
                    <span className="font-semibold text-gray-900 dark:text-white">+15K</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
