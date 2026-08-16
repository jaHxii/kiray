import React from 'react';

const PrivacyPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">
        Privacy Policy
      </h1>

      <div className="prose dark:prose-invert max-w-none">
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">1. Introduction</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            At KIRAY, we take your privacy seriously. This Privacy Policy explains how we collect, use, disclose, and
            safeguard your information when you use our platform.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">2. Information We Collect</h2>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Personal Information</h3>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2 mb-4">
            <li>Name and contact information</li>
            <li>Payment information</li>
            <li>Government-issued ID (for verification)</li>
            <li>Profile pictures and preferences</li>
          </ul>

          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Usage Information</h3>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Device and browser information</li>
            <li>IP address and location data</li>
            <li>Usage patterns and preferences</li>
            <li>Communication history</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">3. How We Use Your Information</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">We use your information to:</p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Provide and improve our services</li>
            <li>Process transactions and payments</li>
            <li>Verify user identity and prevent fraud</li>
            <li>Send service updates and marketing communications</li>
            <li>Analyze platform usage and trends</li>
            <li>Comply with legal obligations</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">4. Information Sharing</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">We may share your information with:</p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Other users (as necessary for transactions)</li>
            <li>Service providers and partners</li>
            <li>Legal authorities when required</li>
            <li>Corporate affiliates</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">5. Data Security</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We implement appropriate technical and organizational measures to protect your information, including:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Encryption of sensitive data</li>
            <li>Regular security assessments</li>
            <li>Access controls and monitoring</li>
            <li>Employee training on data protection</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">6. Your Rights</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">You have the right to:</p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Access your personal information</li>
            <li>Correct inaccurate information</li>
            <li>Request deletion of your information</li>
            <li>Object to processing of your information</li>
            <li>Withdraw consent for marketing communications</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">7. Cookies and Tracking</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We use cookies and similar technologies to:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Remember your preferences</li>
            <li>Analyze platform usage</li>
            <li>Provide personalized content</li>
            <li>Improve user experience</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8. Children's Privacy</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Our platform is not intended for children under 18. We do not knowingly collect information from children
            under 18. If you believe we have collected information from a child under 18, please contact us.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">9. Changes to Privacy Policy</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We may update this Privacy Policy periodically. We will notify you of significant changes through the
            platform or via email.
          </p>
        </section>

        <section>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">10. Contact Us</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            For privacy-related questions or concerns, please contact us at:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Email: privacy@kiray.com</li>
            <li>Phone: +1 (555) 123-4567</li>
            <li>Address: 123 Business Street, New York, NY 10001</li>
          </ul>
        </section>
      </div>
    </div>
  );
};

export default PrivacyPage;