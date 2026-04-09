'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
}

interface Company {
  id: string;
  name: string;
  subscriptionPlan: string;
}

export default function DashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [company, setCompany] = useState<Company | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    const storedUser = localStorage.getItem('user');
    const storedCompany = localStorage.getItem('company');

    if (!accessToken) {
      window.location.href = '/auth/login';
      return;
    }

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    if (storedCompany) {
      setCompany(JSON.parse(storedCompany));
    }

    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Bar */}
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-8">
            <h1 className="text-2xl font-bold text-primary-700">DroneHub</h1>
            <div className="hidden md:flex space-x-6">
              <Link href="/fleet/drones" className="text-gray-600 hover:text-gray-900">Fleet</Link>
              <Link href="/deliveries/requests" className="text-gray-600 hover:text-gray-900">Deliveries</Link>
              <Link href="/insurance/policies" className="text-gray-600 hover:text-gray-900">Insurance</Link>
              <Link href="/hospitals" className="text-gray-600 hover:text-gray-900">Hospitals</Link>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm font-medium text-gray-900">
                {user?.firstName} {user?.lastName || user?.email}
              </p>
              <p className="text-xs text-gray-500">{company?.name}</p>
            </div>
            <button
              onClick={() => {
                localStorage.removeItem('accessToken');
                localStorage.removeItem('user');
                localStorage.removeItem('company');
                window.location.href = '/auth/login';
              }}
              className="px-4 py-2 text-sm text-gray-600 hover:text-gray-900"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900">Welcome to DroneHub</h2>
          <p className="text-gray-600 mt-2">
            Manage your drone fleet, deliveries, and insurance in one place.
          </p>
        </div>

        {/* Dashboard Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Fleet Card */}
          <Link
            href="/fleet/drones"
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Fleet</h3>
              <span className="text-2xl">✈️</span>
            </div>
            <p className="text-gray-600">Manage your drone inventory and status</p>
          </Link>

          {/* Deliveries Card */}
          <Link
            href="/deliveries/requests"
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Deliveries</h3>
              <span className="text-2xl">📦</span>
            </div>
            <p className="text-gray-600">Track delivery requests and missions</p>
          </Link>

          {/* Insurance Card */}
          <Link
            href="/insurance/policies"
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Insurance</h3>
              <span className="text-2xl">🛡️</span>
            </div>
            <p className="text-gray-600">Manage policies and claims</p>
          </Link>

          {/* Hospitals Card */}
          <Link
            href="/hospitals"
            className="bg-white p-6 rounded-lg shadow-sm hover:shadow-md transition"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Hospitals</h3>
              <span className="text-2xl">🏥</span>
            </div>
            <p className="text-gray-600">Manage hospital partners</p>
          </Link>
        </div>

        {/* Getting Started Section */}
        <div className="mt-12 bg-primary-50 border border-primary-200 rounded-lg p-8">
          <h3 className="text-xl font-bold text-primary-900 mb-4">Getting Started</h3>
          <ol className="space-y-3 text-primary-800">
            <li>1. Register your first drone in <Link href="/fleet/drones" className="underline">Fleet Management</Link></li>
            <li>2. Set up an insurance policy in <Link href="/insurance/policies" className="underline">Insurance</Link></li>
            <li>3. Add a hospital partner in <Link href="/hospitals" className="underline">Hospitals</Link></li>
            <li>4. Start accepting delivery requests</li>
          </ol>
        </div>
      </main>
    </div>
  );
}
