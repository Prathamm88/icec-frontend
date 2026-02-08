import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { consumptionAPI } from '../services/api';

const LogData = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    const [formData, setFormData] = useState({
        department: '',
        date: new Date().toISOString().split('T')[0],
        electricity_kwh: '',
        diesel_liters: '',
        petrol_liters: '',
        lpg_kg: '',
        water_kl: '',
        waste_kg: '',
    });

    const departments = [
        { value: 'HOSTEL', label: 'Hostel', icon: '🏠', color: '#10B981' },
        { value: 'CANTEEN', label: 'Canteen', icon: '🍽️', color: '#F59E0B' },
        { value: 'ADMIN', label: 'Administration', icon: '🏢', color: '#3B82F6' },
        { value: 'LABS', label: 'Laboratories', icon: '🔬', color: '#8B5CF6' },
        { value: 'TRANSPORT', label: 'Transport', icon: '🚌', color: '#EF4444' },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
        setError('');
        setSuccess(false);
    };

    const handleDepartmentSelect = (dept) => {
        setFormData({ ...formData, department: dept });
        setError('');
        setSuccess(false);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.department) {
            setError('Please select a department');
            return;
        }

        setLoading(true);
        setError('');

        try {
            // Convert empty strings to 0
            const dataToSubmit = {
                ...formData,
                electricity_kwh: parseFloat(formData.electricity_kwh) || 0,
                diesel_liters: parseFloat(formData.diesel_liters) || 0,
                petrol_liters: parseFloat(formData.petrol_liters) || 0,
                lpg_kg: parseFloat(formData.lpg_kg) || 0,
                water_kl: parseFloat(formData.water_kl) || 0,
                waste_kg: parseFloat(formData.waste_kg) || 0,
            };

            await consumptionAPI.create(dataToSubmit);
            setSuccess(true);

            // Reset form after success
            setFormData({
                department: '',
                date: new Date().toISOString().split('T')[0],
                electricity_kwh: '',
                diesel_liters: '',
                petrol_liters: '',
                lpg_kg: '',
                water_kl: '',
                waste_kg: '',
            });

            // Auto-dismiss success message after 3 seconds
            setTimeout(() => setSuccess(false), 3000);
        } catch (err) {
            const message = err.response?.data?.detail ||
                err.response?.data?.non_field_errors?.[0] ||
                'Failed to submit data. Please try again.';
            setError(message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Log Consumption Data</h1>
                <p className="text-gray-400">
                    Record your department-wise consumption for accurate carbon footprint calculation
                </p>
            </div>

            {/* Success Message */}
            {success && (
                <div className="mb-6 bg-primary-500/10 border border-primary-500/30 text-primary-400 px-4 py-3 rounded-lg flex items-center gap-3">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                    </svg>
                    Data logged successfully! Carbon emissions have been calculated.
                </div>
            )}

            {/* Error Message */}
            {error && (
                <div className="mb-6 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg">
                    {error}
                </div>
            )}

            <form onSubmit={handleSubmit}>
                {/* Department Selection */}
                <div className="card mb-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Select Department</h2>
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                        {departments.map((dept) => (
                            <button
                                key={dept.value}
                                type="button"
                                onClick={() => handleDepartmentSelect(dept.value)}
                                className={`p-4 rounded-xl border-2 transition-all duration-300 text-center ${formData.department === dept.value
                                        ? 'border-primary-500 bg-primary-500/10'
                                        : 'border-white/10 hover:border-white/30 bg-white/5'
                                    }`}
                            >
                                <span className="text-2xl block mb-2">{dept.icon}</span>
                                <span className={`text-sm font-medium ${formData.department === dept.value ? 'text-primary-400' : 'text-gray-300'
                                    }`}>
                                    {dept.label}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Date Selection */}
                <div className="card mb-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Record Date</h2>
                    <input
                        type="date"
                        name="date"
                        value={formData.date}
                        onChange={handleChange}
                        className="input max-w-xs"
                        required
                    />
                </div>

                {/* Consumption Inputs */}
                <div className="card mb-6">
                    <h2 className="text-lg font-semibold text-white mb-4">Consumption Data</h2>

                    {/* Electricity */}
                    <div className="mb-6">
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                            Electricity
                        </h3>
                        <div className="grid grid-cols-1 gap-4">
                            <div>
                                <label className="label">Electricity Consumption (kWh)</label>
                                <input
                                    type="number"
                                    name="electricity_kwh"
                                    value={formData.electricity_kwh}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="e.g., 5000"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Fuel */}
                    <div className="mb-6">
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                            </svg>
                            Fuel
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div>
                                <label className="label">Diesel (Liters)</label>
                                <input
                                    type="number"
                                    name="diesel_liters"
                                    value={formData.diesel_liters}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="e.g., 100"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <div>
                                <label className="label">Petrol (Liters)</label>
                                <input
                                    type="number"
                                    name="petrol_liters"
                                    value={formData.petrol_liters}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="e.g., 50"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <div>
                                <label className="label">LPG (kg)</label>
                                <input
                                    type="number"
                                    name="lpg_kg"
                                    value={formData.lpg_kg}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="e.g., 30"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Water & Waste */}
                    <div>
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3 flex items-center gap-2">
                            <svg className="w-4 h-4 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                            Water & Waste
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                                <label className="label">Water (Kiloliters)</label>
                                <input
                                    type="number"
                                    name="water_kl"
                                    value={formData.water_kl}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="e.g., 200"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                            <div>
                                <label className="label">Waste Generated (kg)</label>
                                <input
                                    type="number"
                                    name="waste_kg"
                                    value={formData.waste_kg}
                                    onChange={handleChange}
                                    className="input"
                                    placeholder="e.g., 150"
                                    min="0"
                                    step="0.01"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Submit Button */}
                <div className="flex gap-4">
                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary flex-1 py-4"
                    >
                        {loading ? (
                            <span className="flex items-center gap-2">
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                Calculating & Saving...
                            </span>
                        ) : (
                            <>
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                Submit Consumption Data
                            </>
                        )}
                    </button>
                    <button
                        type="button"
                        onClick={() => navigate('/records')}
                        className="btn btn-secondary"
                    >
                        View Records
                    </button>
                </div>
            </form>

            {/* Info Card */}
            <div className="mt-8 p-4 rounded-xl bg-accent-500/10 border border-accent-500/30">
                <div className="flex gap-3">
                    <svg className="w-5 h-5 text-accent-400 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <div>
                        <h4 className="text-sm font-medium text-accent-400 mb-1">How it works</h4>
                        <p className="text-sm text-gray-400">
                            Your consumption data is automatically converted to CO₂ equivalent emissions using
                            standard emission factors from IPCC and EPA guidelines. This helps track your
                            institute's carbon footprint accurately.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default LogData;
