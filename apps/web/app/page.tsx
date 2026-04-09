'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function Home() {
  useEffect(() => {
    const accessToken = localStorage.getItem('accessToken');
    if (accessToken) {
      window.location.href = '/dashboard';
    }
  }, []);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-br from-primary-50 via-white to-blue-50 px-4">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl md:text-6xl font-bold text-primary-700 mb-4">
          DroneHub
        </h1>
        <p className="text-xl text-gray-600 mb-8">
          B2B Platform for Drone Companies Managing Hospital Deliveries
        </p>

        <p className="text-gray-600 mb-12 max-w-xl mx-auto">
          Complete fleet management, real-time tracking, insurance, and hospital integration
          for drone delivery services.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/auth/login"
            className="px-8 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition font-medium"
          >
            Sign In
          </Link>
          <Link
            href="/auth/register"
            className="px-8 py-3 bg-white text-primary-600 border-2 border-primary-600 rounded-lg hover:bg-primary-50 transition font-medium"
          >
            Sign Up
          </Link>
        </div>

        {/* Features */}
        <div className="mt-16 grid md:grid-cols-3 gap-8">
          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-3xl mb-3">✈️</div>
            <h3 className="font-bold text-gray-900 mb-2">Fleet Management</h3>
            <p className="text-sm text-gray-600">
              Track drone inventory, maintenance schedules, and flight hours.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-3xl mb-3">🗺️</div>
            <h3 className="font-bold text-gray-900 mb-2">Real-time Tracking</h3>
            <p className="text-sm text-gray-600">
              Live GPS tracking and mission monitoring with geofence visualization.
            </p>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-sm">
            <div className="text-3xl mb-3">🛡️</div>
            <h3 className="font-bold text-gray-900 mb-2">Insurance Management</h3>
            <p className="text-sm text-gray-600">
              Policy management and comprehensive claims tracking.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
