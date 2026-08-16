import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, ArrowLeft, Loader2, XCircle } from 'lucide-react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';

const PaymentSuccessPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  const [verificationStatus, setVerificationStatus] = useState<'success' | 'failed' | 'pending'>('pending');

  const txRef = searchParams.get('tx_ref');

  useEffect(() => {
    const verifyPayment = async () => {
      if (!txRef) {
        setVerificationStatus('failed');
        setIsVerifying(false);
        return;
      }

      try {
        // Verify the payment with our backend
        const response = await apiClient.get(`/payment/verify/${txRef}`);
        
        if (response.data.status === 'success') {
          setVerificationStatus('success');
          toast.success('Payment verified successfully!');
        } else {
          setVerificationStatus('failed');
          toast.error('Payment verification failed.');
        }
      } catch (error) {
        console.error('Payment verification error:', error);
        setVerificationStatus('failed');
        toast.error('Failed to verify payment.');
      } finally {
        setIsVerifying(false);
      }
    };

    verifyPayment();
  }, [txRef]);

  const handleBackToDashboard = () => {
    navigate('/dashboard');
  };

  const handleViewBookings = () => {
    navigate('/dashboard');
  };

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
          <div className="text-center">
            <Loader2 className="w-12 h-12 text-teal-600 mx-auto mb-4 animate-spin" />
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Verifying Payment
            </h2>
            <p className="text-gray-600 dark:text-gray-400">
              Please wait while we verify your payment...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg max-w-md w-full mx-4">
        <div className="text-center">
          {verificationStatus === 'success' ? (
            <>
              <CheckCircle className="w-16 h-16 text-green-600 mx-auto mb-4" />
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Payment Successful!
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Your payment has been processed successfully. You will receive a confirmation email shortly.
              </p>
              <div className="space-y-3">
                <button
                  onClick={handleViewBookings}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-md transition-colors duration-200"
                >
                  View My Bookings
                </button>
                <button
                  onClick={handleBackToDashboard}
                  className="w-full flex items-center justify-center space-x-2 bg-gray-200 hover:bg-gray-300 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-semibold py-3 px-4 rounded-md transition-colors duration-200"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Back to Dashboard</span>
                </button>
              </div>
            </>
          ) : (
            <>
              <div className="w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <XCircle className="w-8 h-8 text-red-600" />
              </div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Payment Failed
              </h1>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Unfortunately, your payment could not be processed. Please try again or contact support if the problem persists.
              </p>
              <div className="space-y-3">
                <button
                  onClick={handleBackToDashboard}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white font-semibold py-3 px-4 rounded-md transition-colors duration-200"
                >
                  Back to Dashboard
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccessPage; 