import { useState, useEffect } from 'react';
import { apiClient } from '../lib/api';

interface Child {
  id: string;
  name: string;
  date_of_birth: string;
  gender: 'male' | 'female';
  guardian_name: string;
  program_id: string;
}

interface MeasurementData {
  height?: number;
  weight?: number;
  head_circumference?: number;
  arm_circumference?: number;
  notes?: string;
}

export function Measure() {
  const [step, setStep] = useState<'select' | 'camera' | 'calibrate' | 'measure' | 'results'>('select');
  const [children, setChildren] = useState<Child[]>([]);
  const [selectedChild, setSelectedChild] = useState<Child | null>(null);
  const [measurements, setMeasurements] = useState<MeasurementData>({
    height: undefined,
    weight: undefined,
    head_circumference: undefined,
    arm_circumference: undefined,
    notes: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchChildren();
  }, []);

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const response = await apiClient.getChildren();
      setChildren(response as Child[]);
    } catch (err: any) {
      setError(err.message || 'Failed to fetch children');
    } finally {
      setLoading(false);
    }
  };

  const handleChildSelect = (child: Child) => {
    setSelectedChild(child);
    setStep('camera');
  };

  const handleMeasurementChange = (field: keyof MeasurementData, value: number | string) => {
    setMeasurements(prev => ({
      ...prev,
      [field]: field === 'notes' ? value : Number(value)
    }));
  };

  const saveMeasurements = async () => {
    if (!selectedChild) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const measurementPayload = {
        child_id: selectedChild.id,
        ...measurements,
        measurement_date: new Date().toISOString()
      };
      
      await apiClient.createMeasurement(measurementPayload);
      setStep('results');
    } catch (err: any) {
      setError(err.message || 'Failed to save measurements');
    } finally {
      setLoading(false);
    }
  };

  const resetMeasurement = () => {
    setSelectedChild(null);
    setMeasurements({
      height: undefined,
      weight: undefined,
      head_circumference: undefined,
      arm_circumference: undefined,
      notes: ''
    });
    setStep('select');
    setError(null);

  };

  const calculateAge = (dateOfBirth: string) => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    const ageInMonths = (today.getFullYear() - birthDate.getFullYear()) * 12 + 
                       (today.getMonth() - birthDate.getMonth());
    
    if (ageInMonths < 12) {
      return `${ageInMonths} months`;
    } else {
      const years = Math.floor(ageInMonths / 12);
      const months = ageInMonths % 12;
      return months > 0 ? `${years}y ${months}m` : `${years} years`;
    }
  };

  const renderSelectStep = () => {
    if (loading) {
      return (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      );
    }

    return (
      <div className="p-6">
        <h1 className="text-2xl font-bold mb-6">Select Child for Measurement</h1>
        
        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}
        
        {children.length === 0 ? (
          <div className="text-center py-8">
            <div className="text-gray-500 mb-4">
              <div className="text-4xl mb-2">👶</div>
              <p>No children registered yet.</p>
              <p className="text-sm">Please register a child first before taking measurements.</p>
            </div>
            <button
              onClick={() => window.location.href = '/children'}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              Register Child
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {children.map((child) => (
              <div
                key={child.id}
                onClick={() => handleChildSelect(child)}
                className="border border-gray-200 rounded-lg p-4 hover:bg-blue-50 hover:border-blue-300 cursor-pointer transition-colors"
              >
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold text-gray-900">{child.name}</h3>
                    <p className="text-sm text-gray-600">
                      {child.gender === 'male' ? '👦' : '👧'} {calculateAge(child.date_of_birth)}
                    </p>
                    <p className="text-sm text-gray-500">Guardian: {child.guardian_name}</p>
                  </div>
                  <div className="text-blue-600">
                    →
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderCameraStep = () => (
    <div className="p-6">
      <div className="mb-4">
        <button
          onClick={() => setStep('select')}
          className="text-blue-600 hover:text-blue-800 flex items-center"
        >
          ← Back to Child Selection
        </button>
      </div>
      
      {selectedChild && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-blue-800">Selected Child</h3>
          <p className="text-blue-700">{selectedChild.name} - {calculateAge(selectedChild.date_of_birth)}</p>
        </div>
      )}
      
      <h1 className="text-2xl font-bold mb-6">Camera Setup</h1>
      <div className="bg-gray-200 aspect-video rounded-lg mb-4 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">📷</div>
          <p>Camera will be activated here</p>
        </div>
      </div>
      <div className="space-y-4">
        <button
          onClick={() => setStep('calibrate')}
          className="w-full bg-green-600 text-white p-3 rounded-lg font-semibold hover:bg-green-700 transition-colors"
        >
          Start Camera
        </button>
        <button
          onClick={() => setStep('select')}
          className="w-full bg-gray-600 text-white p-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
        >
          Back
        </button>
      </div>
    </div>
  );

  const renderCalibrateStep = () => (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Calibration</h1>
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
        <h3 className="font-semibold text-yellow-800 mb-2">📏 Calibration Instructions</h3>
        <p className="text-sm text-yellow-700 mb-2">
          Place a 5cm reference object (like a coin or ruler) on the measuring tape and tap on both ends.
        </p>
      </div>
      <div className="bg-gray-200 aspect-video rounded-lg mb-4 flex items-center justify-center">
        <div className="text-center text-gray-500">
          <div className="text-4xl mb-2">📐</div>
          <p>Tap to set calibration points</p>
        </div>
      </div>
      <div className="space-y-4">
        <button
          onClick={() => setStep('measure')}
          className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
        >
          Start Measuring
        </button>
        <button
          onClick={() => setStep('camera')}
          className="w-full bg-gray-600 text-white p-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
        >
          Back
        </button>
      </div>
    </div>
  );

  const renderMeasureStep = () => (
    <div className="p-6">
      {selectedChild && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
          <h3 className="font-semibold text-blue-800">Measuring</h3>
          <p className="text-blue-700">{selectedChild.name} - {calculateAge(selectedChild.date_of_birth)}</p>
        </div>
      )}
      
      <h1 className="text-2xl font-bold mb-6">Record Measurements</h1>
      
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}
      
      <div className="space-y-4">
        <div className="bg-white rounded-lg p-4 border">
          <h3 className="font-semibold mb-4">Enter Measurements</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Height (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={measurements.height || ''}
                onChange={(e) => handleMeasurementChange('height', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter height"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={measurements.weight || ''}
                onChange={(e) => handleMeasurementChange('weight', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter weight"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Head Circumference (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={measurements.head_circumference || ''}
                onChange={(e) => handleMeasurementChange('head_circumference', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter head circumference"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Arm Circumference (cm)
              </label>
              <input
                type="number"
                step="0.1"
                value={measurements.arm_circumference || ''}
                onChange={(e) => handleMeasurementChange('arm_circumference', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Enter arm circumference"
              />
            </div>
          </div>
          
          <div className="mt-4">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Notes (optional)
            </label>
            <textarea
              value={measurements.notes || ''}
              onChange={(e) => handleMeasurementChange('notes', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={3}
              placeholder="Add any additional notes..."
            />
          </div>
        </div>
        
        <button
          onClick={saveMeasurements}
          disabled={loading || (!measurements.height && !measurements.weight && !measurements.head_circumference && !measurements.arm_circumference)}
          className="w-full bg-green-600 text-white p-3 rounded-lg font-semibold hover:bg-green-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
        >
          {loading ? 'Saving...' : 'Save Measurements'}
        </button>
        
        <button
          onClick={() => setStep('calibrate')}
          className="w-full bg-gray-600 text-white p-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
        >
          Back
        </button>
      </div>
    </div>
  );

  const renderResultsStep = () => (
    <div className="p-6">
      <div className="text-center">
        <div className="text-green-600 text-6xl mb-4">✅</div>
        <h1 className="text-2xl font-bold text-green-800 mb-2">Measurements Saved!</h1>
        <p className="text-gray-600 mb-6">
          Measurements for {selectedChild?.name} have been successfully recorded.
        </p>
        
        <div className="bg-white rounded-lg p-4 border mb-6 text-left">
          <h3 className="font-semibold mb-2">Recorded Measurements:</h3>
          <div className="space-y-1 text-sm">
            {measurements.height && (
              <div className="flex justify-between">
                <span>Height:</span>
                <span className="font-mono">{measurements.height} cm</span>
              </div>
            )}
            {measurements.weight && (
              <div className="flex justify-between">
                <span>Weight:</span>
                <span className="font-mono">{measurements.weight} kg</span>
              </div>
            )}
            {measurements.head_circumference && (
              <div className="flex justify-between">
                <span>Head Circumference:</span>
                <span className="font-mono">{measurements.head_circumference} cm</span>
              </div>
            )}
            {measurements.arm_circumference && (
              <div className="flex justify-between">
                <span>Arm Circumference:</span>
                <span className="font-mono">{measurements.arm_circumference} cm</span>
              </div>
            )}
            {measurements.notes && (
              <div className="mt-2">
                <span className="font-medium">Notes:</span>
                <p className="text-gray-600 mt-1">{measurements.notes}</p>
              </div>
            )}
          </div>
        </div>
        
        <div className="space-y-3">
          <button
            onClick={resetMeasurement}
            className="w-full bg-blue-600 text-white p-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Take Another Measurement
          </button>
          <button
            onClick={() => window.location.href = '/history'}
            className="w-full bg-gray-600 text-white p-3 rounded-lg font-semibold hover:bg-gray-700 transition-colors"
          >
            View History
          </button>
        </div>
      </div>
    </div>
  );

  switch (step) {
    case 'select':
      return renderSelectStep();
    case 'camera':
      return renderCameraStep();
    case 'calibrate':
      return renderCalibrateStep();
    case 'measure':
      return renderMeasureStep();
    case 'results':
      return renderResultsStep();
    default:
      return renderSelectStep();
  }
}