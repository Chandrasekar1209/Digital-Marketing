import Hero from '@/components/Hero';

export default function Home() {
  return (
    <div>
      <Hero />
      
      {/* Additional sections */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-center text-gray-900 dark:text-white mb-12">
            Why Choose Daily Reports?
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Real-Time Insights',
                description: 'Get instant access to your social media metrics the moment they\'re updated. No delays, no waiting.',
                icon: '📈',
              },
              {
                title: 'Multi-Platform Support',
                description: 'Track performance across Instagram, TikTok, LinkedIn, Twitter, YouTube, and more in one dashboard.',
                icon: '🌐',
              },
              {
                title: 'Smart Automation',
                description: 'Set it and forget it. Receive automated daily reports sent to your inbox every morning.',
                icon: '🤖',
              },
              {
                title: 'Detailed Analytics',
                description: 'Dig deep into engagement, reach, impressions, follower growth, and audience demographics.',
                icon: '📊',
              },
              {
                title: 'Custom Reports',
                description: 'Choose which metrics matter most to you. Customize your reports exactly how you want them.',
                icon: '⚙️',
              },
              {
                title: '24/7 Support',
                description: 'Our dedicated support team is here to help you succeed, whenever you need us.',
                icon: '💬',
              },
            ].map((feature) => (
              <div key={feature.title} className="bg-gray-50 dark:bg-gray-900 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-lg transition-shadow">
                <div className="text-4xl mb-4">{feature.icon}</div>
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Transform Your Social Media Strategy?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of creators and businesses already using Daily Reports to track their success.
          </p>
          <button className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-blue-50 transition-colors">
            Start Your Free Trial Today
          </button>
        </div>
      </section>
    </div>
  );
}
