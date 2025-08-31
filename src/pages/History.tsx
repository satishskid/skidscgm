import { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { apiClient } from '../services/api';

interface Child {
  id: string;
  name: string;
  date_of_birth: string;
  gender: 'male' | 'female';
  program_id: string;
}

interface Measurement {
  id: string;
  child_id: string;
  child_name?: string;
  height?: number;
  weight?: number;
  head_circumference?: number;
  arm_circumference?: number;
  notes?: string;
  measured_at: string;
  created_at: string;
}

interface ChartDataPoint {
  date: string;
  age: number;
  height?: number;
  weight?: number;
  head_circumference?: number;
  arm_circumference?: number;
}

export function History() {
  const [selectedChild, setSelectedChild] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'list' | 'chart'>('list');
  const [children, setChildren] = useState<Child[]>([]);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Fetch children and measurements
      const [childrenResponse, measurementsResponse] = await Promise.all([
        apiClient.getChildren(),
        apiClient.getMeasurements()
      ]);
      
      const childrenData = (childrenResponse as any).children || [];
      const measurementsData = (measurementsResponse as any).measurements || [];
      
      // Add child names to measurements
      const enrichedMeasurements = measurementsData.map((measurement: Measurement) => {
        const child = childrenData.find((c: Child) => c.id === measurement.child_id);
        return {
          ...measurement,
          child_name: child?.name || 'Unknown Child'
        };
      });
      
      setChildren(childrenData);
      setMeasurements(enrichedMeasurements);
    } catch (err) {
      console.error('Error fetching data:', err);
      setError('Failed to load data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (dateOfBirth: string, measurementDate: string) => {
    const birth = new Date(dateOfBirth);
    const measurement = new Date(measurementDate);
    const ageInMonths = (measurement.getFullYear() - birth.getFullYear()) * 12 + 
                       (measurement.getMonth() - birth.getMonth());
    
    const years = Math.floor(ageInMonths / 12);
    const months = ageInMonths % 12;
    
    if (years === 0) {
      return `${months} month${months !== 1 ? 's' : ''}`;
    } else if (months === 0) {
      return `${years} year${years !== 1 ? 's' : ''}`;
    } else {
      return `${years} year${years !== 1 ? 's' : ''} ${months} month${months !== 1 ? 's' : ''}`;
    }
  };

  const filteredMeasurements = selectedChild === 'all' 
    ? measurements 
    : measurements.filter(m => m.child_id === selectedChild);

  const prepareChartData = (): ChartDataPoint[] => {
    if (selectedChild === 'all') return [];
    
    const child = children.find(c => c.id === selectedChild);
    if (!child) return [];
    
    return filteredMeasurements
      .sort((a, b) => new Date(a.measured_at).getTime() - new Date(b.measured_at).getTime())
      .map(measurement => {
        const measurementDate = new Date(measurement.measured_at);
        const birthDate = new Date(child.date_of_birth);
        const ageInMonths = (measurementDate.getFullYear() - birthDate.getFullYear()) * 12 + 
                           (measurementDate.getMonth() - birthDate.getMonth());
        
        return {
          date: measurementDate.toLocaleDateString(),
          age: ageInMonths,
          height: measurement.height,
          weight: measurement.weight,
          head_circumference: measurement.head_circumference,
          arm_circumference: measurement.arm_circumference
        };
      });
  };

  const chartData = prepareChartData();

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex justify-center items-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-2 text-gray-600">Loading measurements...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
        <button
          onClick={fetchData}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Growth History</h1>
        <div className="flex gap-4 items-center">
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('list')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              List
            </button>
            <button
              onClick={() => setViewMode('chart')}
              className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'chart' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              Charts
            </button>
          </div>
          <select
            value={selectedChild}
            onChange={(e) => setSelectedChild(e.target.value)}
            className="p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">All Children</option>
            {children.map(child => (
              <option key={child.id} value={child.id}>{child.name}</option>
            ))}
          </select>
        </div>
      </div>

      {filteredMeasurements.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📊</div>
          <h2 className="text-xl font-semibold text-gray-600 mb-2">
            No measurements yet
          </h2>
          <p className="text-gray-500 mb-6">
            {selectedChild === 'all' ? 'No measurements found for any children' : 'No measurements found for this child'}
          </p>
          <button 
            onClick={() => window.location.href = '/measure'}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Take Measurement
          </button>
        </div>
      ) : viewMode === 'chart' && selectedChild !== 'all' ? (
        <div className="space-y-6">
          {chartData.length > 0 && (
            <>
              {/* Height Chart */}
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Height Over Time</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line 
                      type="monotone" 
                      dataKey="height" 
                      stroke="#3B82F6" 
                      strokeWidth={2}
                      dot={{ fill: '#3B82F6', strokeWidth: 2, r: 4 }}
                      name="Height (cm)"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Weight Chart */}
              {chartData.some(d => d.weight) && (
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                  <h3 className="text-lg font-semibold mb-4">Weight Over Time</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        dot={{ fill: '#10B981', strokeWidth: 2, r: 4 }}
                        name="Weight (kg)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Head Circumference Chart */}
              {chartData.some(d => d.head_circumference) && (
                <div className="bg-white rounded-lg p-6 shadow-sm border">
                  <h3 className="text-lg font-semibold mb-4">Head Circumference Over Time</h3>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="head_circumference" 
                        stroke="#F59E0B" 
                        strokeWidth={2}
                        dot={{ fill: '#F59E0B', strokeWidth: 2, r: 4 }}
                        name="Head Circumference (cm)"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}

              {/* Combined Growth Chart */}
              <div className="bg-white rounded-lg p-6 shadow-sm border">
                <h3 className="text-lg font-semibold mb-4">Combined Growth Metrics</h3>
                <ResponsiveContainer width="100%" height={400}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    {chartData.some(d => d.height) && (
                      <Line 
                        type="monotone" 
                        dataKey="height" 
                        stroke="#3B82F6" 
                        strokeWidth={2}
                        name="Height (cm)"
                      />
                    )}
                    {chartData.some(d => d.weight) && (
                      <Line 
                        type="monotone" 
                        dataKey="weight" 
                        stroke="#10B981" 
                        strokeWidth={2}
                        name="Weight (kg)"
                      />
                    )}
                    {chartData.some(d => d.head_circumference) && (
                      <Line 
                        type="monotone" 
                        dataKey="head_circumference" 
                        stroke="#F59E0B" 
                        strokeWidth={2}
                        name="Head Circumference (cm)"
                      />
                    )}
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      ) : viewMode === 'chart' && selectedChild === 'all' ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-4">📈</div>
          <h2 className="text-xl font-semibold text-gray-600 mb-2">
            Select a child to view charts
          </h2>
          <p className="text-gray-500">
            Charts are available for individual children only
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredMeasurements.map((measurement) => {
            const child = children.find(c => c.id === measurement.child_id);
            return (
              <div key={measurement.id} className="bg-white rounded-lg p-4 shadow-sm border">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <h3 className="font-semibold text-lg">{measurement.child_name}</h3>
                    <p className="text-sm text-gray-600">
                      {new Date(measurement.measured_at).toLocaleDateString()}
                      {child && (
                        <span> • {calculateAge(child.date_of_birth, measurement.measured_at)}</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  {measurement.height && (
                    <div>
                      <div className="text-sm text-gray-600">Height</div>
                      <div className="text-lg font-semibold">{measurement.height} cm</div>
                    </div>
                  )}
                  {measurement.weight && (
                    <div>
                      <div className="text-sm text-gray-600">Weight</div>
                      <div className="text-lg font-semibold">{measurement.weight} kg</div>
                    </div>
                  )}
                  {measurement.head_circumference && (
                    <div>
                      <div className="text-sm text-gray-600">Head Circumference</div>
                      <div className="text-lg font-semibold">{measurement.head_circumference} cm</div>
                    </div>
                  )}
                  {measurement.arm_circumference && (
                    <div>
                      <div className="text-sm text-gray-600">Arm Circumference</div>
                      <div className="text-lg font-semibold">{measurement.arm_circumference} cm</div>
                    </div>
                  )}
                </div>

                {measurement.notes && (
                  <div className="border-t pt-3">
                    <div className="text-sm font-medium text-gray-700 mb-1">Notes</div>
                    <p className="text-sm text-gray-600">{measurement.notes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}