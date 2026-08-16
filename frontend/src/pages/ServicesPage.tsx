import React from 'react';
import { Link } from 'react-router-dom';
import { Home, Car, Smartphone, PenTool as Tool, ShoppingBag, Building, Shield, DollarSign } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const ServicesPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-16">
        <h1 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
          Our Services
        </h1>
        <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
          Comprehensive rental and management solutions for all your needs
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
            <Home className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Residential Rentals
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Find your perfect home with our extensive selection of apartments, houses, and rooms for rent.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
            <Car className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Vehicle Rentals
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Access a wide range of vehicles, from luxury cars to practical bikes for your transportation needs.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
            <Smartphone className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Electronics Rental
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Rent the latest electronics and gadgets without the commitment of purchasing.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
            <Tool className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Equipment & Tools
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Professional tools and equipment available for your projects and needs.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
            <ShoppingBag className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Fashion & Accessories
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Rent designer clothing and accessories for special occasions.
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
          <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center mb-4">
            <Building className="w-6 h-6 text-teal-600 dark:text-teal-400" />
          </div>
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Property Management
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            Comprehensive property management solutions for building owners and managers.
          </p>
        </div>
      </div>

      <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-8 mb-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 dark:text-white mb-8">
          Additional Features
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center flex-shrink-0">
              <Shield className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Secure Transactions
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                All payments and transactions are protected with industry-standard security measures.
              </p>
            </div>
          </div>

          <div className="flex items-start space-x-4">
            <div className="w-12 h-12 bg-teal-100 dark:bg-teal-900 rounded-lg flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-6 h-6 text-teal-600 dark:text-teal-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                Flexible Payments
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Multiple payment options and flexible rental terms to suit your needs.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">
          Ready to Get Started?
        </h2>
        <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
          Join KIRAY today and discover the perfect rental solutions for your needs.
        </p>
        {!isAuthenticated && (
          <Link 
            to="/register"
            className="inline-block px-8 py-3 bg-teal-600 hover:bg-teal-700 text-white font-medium rounded-lg transition-colors duration-200"
          >
            Sign Up Now
          </Link>
        )}
      </div>
    </div>
  );
};

export default ServicesPage;