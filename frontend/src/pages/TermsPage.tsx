import React from 'react';

const TermsPage: React.FC = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-8">
        Terms and Conditions
      </h1>

      <div className="prose dark:prose-invert max-w-none">
        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">1. Introduction</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Welcome to KIRAY. By accessing or using our platform, you agree to be bound by these terms and conditions.
            Please read them carefully before using our services.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">2. Definitions</h2>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>"Platform" refers to the KIRAY website and services</li>
            <li>"User" refers to any person who accesses or uses the Platform</li>
            <li>"Listing" refers to any item or property posted for rent on the Platform</li>
            <li>"Owner" refers to users who post listings for rent</li>
            <li>"Renter" refers to users who rent items or properties through the Platform</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">3. Account Registration</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            To use certain features of the Platform, you must register for an account. You agree to:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Provide accurate and complete information</li>
            <li>Maintain the security of your account credentials</li>
            <li>Notify us immediately of any unauthorized use</li>
            <li>Accept responsibility for all activities under your account</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">4. Listing and Rental Terms</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            When posting or renting items through our Platform:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Listings must be accurate and truthful</li>
            <li>Owners must have the right to rent listed items</li>
            <li>Renters must use items as intended and return them in original condition</li>
            <li>All transactions must be completed through our Platform</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">5. Payments and Fees</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Our payment terms include:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>All payments must be made through our secure payment system</li>
            <li>Platform fees are non-refundable</li>
            <li>Cancellation policies vary by listing type</li>
            <li>Damage deposits may be required for certain items</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">6. User Conduct</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Users agree not to:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Violate any applicable laws or regulations</li>
            <li>Harass or discriminate against other users</li>
            <li>Post false or misleading information</li>
            <li>Attempt to circumvent our security measures</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">7. Privacy and Data Protection</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We are committed to protecting your privacy. Our collection and use of personal data is governed by our
            Privacy Policy, which is incorporated into these terms by reference.
          </p>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">8. Limitation of Liability</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            KIRAY is not liable for:
          </p>
          <ul className="list-disc pl-6 text-gray-600 dark:text-gray-400 space-y-2">
            <li>Direct or indirect damages arising from use of the Platform</li>
            <li>Disputes between users</li>
            <li>Loss or damage to rented items</li>
            <li>Service interruptions or technical issues</li>
          </ul>
        </section>

        <section className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">9. Changes to Terms</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We reserve the right to modify these terms at any time. Users will be notified of significant changes,
            and continued use of the Platform constitutes acceptance of modified terms.
          </p>
        </section>
      </div>
    </div>
  );
};

export default TermsPage;