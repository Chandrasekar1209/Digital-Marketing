'use client';

import { Check } from 'lucide-react';

interface PricingTier {
  name: string;
  price: string;
  description: string;
  features: string[];
  cta: string;
  highlighted?: boolean;
}

const pricingTiers: PricingTier[] = [
  {
    name: 'Starter',
    price: '$29',
    description: 'Perfect for freelancers and small accounts',
    features: [
      'Up to 5 social accounts',
      'Daily reports via email',
      'Basic analytics dashboard',
      'Community support',
      '30-day data history',
    ],
    cta: 'Start Free Trial',
  },
  {
    name: 'Professional',
    price: '$79',
    description: 'Ideal for growing businesses and agencies',
    features: [
      'Unlimited social accounts',
      'Real-time notifications',
      'Advanced analytics & insights',
      'Custom report scheduling',
      '1-year data history',
      'Priority email support',
      'API access',
      'Team collaboration (3 members)',
    ],
    cta: 'Start Free Trial',
    highlighted: true,
  },
  {
    name: 'Enterprise',
    price: 'Custom',
    description: 'For large organizations with custom needs',
    features: [
      'Everything in Professional',
      'Custom integrations',
      'Dedicated account manager',
      'White-label reports',
      'Unlimited team members',
      'Advanced security & compliance',
      'Phone & email support 24/7',
      'Custom analytics training',
    ],
    cta: 'Contact Sales',
  },
];

export default function PricingTable() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
            Simple, Transparent Pricing
          </h2>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
            Choose the perfect plan for your needs. Always flexible to scale as you grow.
          </p>
        </div>

        {/* Pricing Cards */}
        <div className="grid md:grid-cols-3 gap-8 lg:gap-6">
          {pricingTiers.map((tier) => (
            <div
              key={tier.name}
              className={`relative rounded-2xl transition-all duration-300 ${
                tier.highlighted
                  ? 'md:scale-105 bg-gradient-to-b from-blue-600 to-blue-700 text-white shadow-2xl'
                  : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white shadow-lg hover:shadow-xl'
              } border ${tier.highlighted ? 'border-blue-400' : 'border-gray-200 dark:border-gray-700'} overflow-hidden`}
            >
              {tier.highlighted && (
                <div className="absolute top-0 right-0 bg-yellow-400 text-gray-900 px-4 py-1 text-sm font-semibold rounded-bl-lg">
                  Most Popular
                </div>
              )}

              <div className="p-8">
                {/* Tier Info */}
                <h3 className={`text-2xl font-bold mb-2 ${tier.highlighted ? 'text-white' : 'text-gray-900 dark:text-white'}`}>
                  {tier.name}
                </h3>
                <p className={tier.highlighted ? 'text-blue-100' : 'text-gray-600 dark:text-gray-400'}>
                  {tier.description}
                </p>

                {/* Price */}
                <div className="my-6">
                  <span className="text-4xl md:text-5xl font-bold">{tier.price}</span>
                  {tier.price !== 'Custom' && (
                    <span className={tier.highlighted ? 'text-blue-100' : 'text-gray-600 dark:text-gray-400'}>
                      /month
                    </span>
                  )}
                </div>

                {/* CTA Button */}
                <button
                  className={`w-full py-3 px-6 rounded-lg font-semibold mb-8 transition-all duration-200 ${
                    tier.highlighted
                      ? 'bg-white text-blue-600 hover:bg-blue-50'
                      : 'bg-blue-600 text-white hover:bg-blue-700'
                  }`}
                >
                  {tier.cta}
                </button>

                {/* Features */}
                <div className="space-y-4">
                  {tier.features.map((feature) => (
                    <div key={feature} className="flex items-start gap-3">
                      <Check
                        className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                          tier.highlighted ? 'text-blue-100' : 'text-green-500'
                        }`}
                      />
                      <span className={tier.highlighted ? 'text-blue-50' : 'text-gray-700 dark:text-gray-300'}>
                        {feature}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-8 text-center">
            Frequently Asked Questions
          </h3>
          <div className="space-y-4">
            {[
              {
                q: 'Can I change plans anytime?',
                a: 'Yes, you can upgrade or downgrade your plan at any time. Changes will be reflected in your next billing cycle.',
              },
              {
                q: 'Is there a free trial?',
                a: 'Absolutely! All plans come with a 14-day free trial. No credit card required to get started.',
              },
              {
                q: 'What payment methods do you accept?',
                a: 'We accept all major credit cards, PayPal, and bank transfers for enterprise customers.',
              },
              {
                q: 'Is my data secure?',
                a: 'Your data is encrypted and stored securely. We comply with GDPR and SOC 2 standards.',
              },
            ].map((faq) => (
              <div key={faq.q} className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-gray-200 dark:border-gray-700">
                <h4 className="font-semibold text-gray-900 dark:text-white mb-2">{faq.q}</h4>
                <p className="text-gray-600 dark:text-gray-400">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
