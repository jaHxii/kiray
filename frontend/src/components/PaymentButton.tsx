import React, { useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';
import apiClient from '../lib/api';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

interface PaymentButtonProps {
  bookingId: string;
  amount: number;
  listingTitle: string;
}

const PaymentButton: React.FC<PaymentButtonProps> = ({ bookingId, amount, listingTitle }) => {
  const [isLoading, setIsLoading] = useState(false);

  const handlePayment = async () => {
    if (!window.confirm(`Are you sure you want to proceed with payment of $${amount.toFixed(2)} for ${listingTitle}?`)) {
      return;
    }

    setIsLoading(true);
    console.log('Initiating payment for bookingId:', bookingId);
    try {
      const response = await apiClient.post('/payment/initiate', {
        bookingId: bookingId,
      });

      const { paymentUrl } = response.data;
      
      // Redirect to Chapa payment page
      window.location.href = paymentUrl;
    } catch (error: unknown) {
      console.error('Payment initiation failed:', error);
      const err = error as AxiosError<{ message?: string }>;
      const errorMessage = err.response?.data?.message || 'Failed to initiate payment. Please try again.';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      onClick={handlePayment}
      disabled={isLoading}
      className="inline-flex items-center justify-center px-3 py-1.5 text-sm font-medium text-white bg-green-600 rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
    >
      {isLoading ? (
        <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
      ) : (
        <CreditCard className="w-4 h-4 mr-1.5" />
      )}
      {isLoading ? 'Processing...' : 'Pay Now'}
    </button>
  );
};

export default PaymentButton; 