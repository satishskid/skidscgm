import { useState, useEffect } from 'react';
import { apiClient } from '../lib/api';

interface AdminStats {
  totalUsers: number;
  totalChildren: number;
  totalMeasurements: number;
  totalPrograms: number;
  recentMeasurements: any[];
}

export function AdminDashboard() {
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalChildren: 0,
    totalMeasurements: 0,
    totalPrograms: 0,
    recentMeasurements: []
  });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAdminData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const [statsRes, measurementsRes] = await Promise.all([
          apiClient.getAdminStats(),
          apiClient.getAdminMeasurements({ limit: 10 })
        ]) as any[];

        setStats({
          totalUsers: statsRes.totalUsers || 0,
          totalChildren: statsRes.totalChildren || 0,
          totalMeasurements: statsRes.totalMeasurements || 0,
          totalPrograms: statsRes.totalPrograms || 0,
          recentMeasurements: measurementsRes.data || []
        });
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to load admin data');
      } finally {
        setIsLoading(false);
      }
    };

    fetchAdminData();
  }, []);

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded">
          <h3 className="font-semibold">Error Loading Dashboard</h3>
          <p>{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Dashboard</h1>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="text-2xl font-bold text-blue-600">{stats.totalUsers}</div>
          <div className="text-sm text-gray-600">Total Users</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="text-2xl font-bold text-green-600">{stats.totalChildren}</div>
          <div className="text-sm text-gray-600">Total Children</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="text-2xl font-bold text-purple-600">{stats.totalMeasurements}</div>
          <div className="text-sm text-gray-600">Total Measurements</div>
        </div>
        <div className="bg-white rounded-lg p-4 shadow-sm border">
          <div className="text-2xl font-bold text-orange-600">{stats.totalPrograms}</div>
          <div className="text-sm text-gray-600">Total Programs</div>
        </div>
      </div>

      {/* Recent Measurements */}
      <div className="bg-white rounded-lg shadow-sm border">
        <div className="p-4 border-b">
          <h2 className="text-lg font-semibold">Recent Measurements</h2>
        </div>
        <div className="p-4">
          {stats.recentMeasurements.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No measurements found</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Child</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">CHW</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Program</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Height</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Weight</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentMeasurements.map((measurement, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="py-2 px-3 text-sm">{measurement.childName || 'N/A'}</td>
                      <td className="py-2 px-3 text-sm">{measurement.chwName || 'N/A'}</td>
                      <td className="py-2 px-3 text-sm">{measurement.programName || 'N/A'}</td>
                      <td className="py-2 px-3 text-sm">{measurement.height ? `${measurement.height} cm` : 'N/A'}</td>
                      <td className="py-2 px-3 text-sm">{measurement.weight ? `${measurement.weight} kg` : 'N/A'}</td>
                      <td className="py-2 px-3 text-sm">
                        <span className={`px-2 py-1 rounded-full text-xs ${
                          measurement.nutritional_status === 'Normal' 
                            ? 'bg-green-100 text-green-800'
                            : measurement.nutritional_status === 'Moderate Acute Malnutrition'
                            ? 'bg-yellow-100 text-yellow-800'
                            : measurement.nutritional_status === 'Severe Acute Malnutrition'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {measurement.nutritional_status || 'Unknown'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-sm">
                        {measurement.measured_at 
                          ? new Date(measurement.measured_at).toLocaleDateString()
                          : 'N/A'
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
        <button className="bg-blue-600 text-white p-4 rounded-lg hover:bg-blue-700 transition-colors">
          <div className="text-lg font-semibold">👥 Manage Users</div>
          <div className="text-sm opacity-90">Add, edit, or remove users</div>
        </button>
        <button className="bg-green-600 text-white p-4 rounded-lg hover:bg-green-700 transition-colors">
          <div className="text-lg font-semibold">📋 Manage Programs</div>
          <div className="text-sm opacity-90">Create and manage programs</div>
        </button>
        <button className="bg-purple-600 text-white p-4 rounded-lg hover:bg-purple-700 transition-colors">
          <div className="text-lg font-semibold">📊 View Reports</div>
          <div className="text-sm opacity-90">Generate detailed reports</div>
        </button>
      </div>
    </div>
  );
}