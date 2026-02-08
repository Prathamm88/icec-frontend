import { useState, useEffect } from 'react';
import { consumptionAPI } from '../services/api';

const Records = () => {
    const [records, setRecords] = useState([]);
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState(null);
    const [filter, setFilter] = useState({
        department: '',
        month: '',
    });

    useEffect(() => {
        fetchRecords();
    }, []);

    const fetchRecords = async () => {
        try {
            setLoading(true);
            const response = await consumptionAPI.getAll();
            setRecords(response.data);
        } catch (error) {
            console.error('Failed to fetch records:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async (id) => {
        try {
            await consumptionAPI.delete(id);
            setRecords(records.filter((r) => r.id !== id));
            setDeleteId(null);
        } catch (error) {
            console.error('Failed to delete record:', error);
        }
    };

    const departmentColors = {
        HOSTEL: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
        CANTEEN: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
        ADMIN: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
        LABS: 'bg-violet-500/20 text-violet-400 border-violet-500/30',
        TRANSPORT: 'bg-red-500/20 text-red-400 border-red-500/30',
    };

    const departmentNames = {
        HOSTEL: 'Hostel',
        CANTEEN: 'Canteen',
        ADMIN: 'Administration',
        LABS: 'Laboratories',
        TRANSPORT: 'Transport',
    };

    const filteredRecords = records.filter((record) => {
        if (filter.department && record.department !== filter.department) return false;
        if (filter.month && !record.date.startsWith(filter.month)) return false;
        return true;
    });

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="spinner" />
            </div>
        );
    }

    return (
        <div className="animate-fade-in">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-white mb-2">Consumption Records</h1>
                    <p className="text-gray-400">View and manage your logged consumption data</p>
                </div>
                <button onClick={fetchRecords} className="btn btn-secondary">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                </button>
            </div>

            {/* Filters */}
            <div className="card mb-6">
                <div className="flex flex-wrap gap-4">
                    <div>
                        <label className="label">Filter by Department</label>
                        <select
                            value={filter.department}
                            onChange={(e) => setFilter({ ...filter, department: e.target.value })}
                            className="select"
                        >
                            <option value="">All Departments</option>
                            {Object.entries(departmentNames).map(([key, name]) => (
                                <option key={key} value={key}>{name}</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="label">Filter by Month</label>
                        <input
                            type="month"
                            value={filter.month}
                            onChange={(e) => setFilter({ ...filter, month: e.target.value })}
                            className="input"
                        />
                    </div>
                    {(filter.department || filter.month) && (
                        <div className="flex items-end">
                            <button
                                onClick={() => setFilter({ department: '', month: '' })}
                                className="btn btn-secondary"
                            >
                                Clear Filters
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                <div className="card bg-primary-500/10 border-primary-500/30">
                    <p className="text-sm text-gray-400 mb-1">Total Records</p>
                    <p className="text-2xl font-bold text-white">{filteredRecords.length}</p>
                </div>
                <div className="card bg-blue-500/10 border-blue-500/30">
                    <p className="text-sm text-gray-400 mb-1">Total Emissions</p>
                    <p className="text-2xl font-bold text-white">
                        {(filteredRecords.reduce((sum, r) => sum + r.total_emissions, 0) / 1000).toFixed(2)} t CO₂e
                    </p>
                </div>
                <div className="card bg-amber-500/10 border-amber-500/30">
                    <p className="text-sm text-gray-400 mb-1">Avg per Record</p>
                    <p className="text-2xl font-bold text-white">
                        {filteredRecords.length > 0
                            ? (filteredRecords.reduce((sum, r) => sum + r.total_emissions, 0) / filteredRecords.length).toFixed(2)
                            : 0} kg CO₂e
                    </p>
                </div>
            </div>

            {/* Records Table */}
            <div className="card">
                {filteredRecords.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Date</th>
                                    <th>Department</th>
                                    <th>Electricity</th>
                                    <th>Fuel</th>
                                    <th>Water</th>
                                    <th>Waste</th>
                                    <th>Total Emissions</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredRecords.map((record) => (
                                    <tr key={record.id}>
                                        <td className="text-white font-medium">
                                            {new Date(record.date).toLocaleDateString('en-IN', {
                                                day: '2-digit',
                                                month: 'short',
                                                year: 'numeric',
                                            })}
                                        </td>
                                        <td>
                                            <span className={`px-2 py-1 rounded-md text-xs font-medium border ${departmentColors[record.department]}`}>
                                                {departmentNames[record.department] || record.department}
                                            </span>
                                        </td>
                                        <td className="text-gray-300">{record.electricity_kwh} kWh</td>
                                        <td className="text-gray-300">
                                            {record.diesel_liters > 0 && `D: ${record.diesel_liters}L `}
                                            {record.petrol_liters > 0 && `P: ${record.petrol_liters}L `}
                                            {record.lpg_kg > 0 && `LPG: ${record.lpg_kg}kg`}
                                            {!record.diesel_liters && !record.petrol_liters && !record.lpg_kg && '-'}
                                        </td>
                                        <td className="text-gray-300">{record.water_kl} kL</td>
                                        <td className="text-gray-300">{record.waste_kg} kg</td>
                                        <td>
                                            <span className="text-primary-400 font-semibold">
                                                {record.total_emissions.toFixed(2)} kg
                                            </span>
                                        </td>
                                        <td>
                                            <button
                                                onClick={() => setDeleteId(record.id)}
                                                className="text-red-400 hover:text-red-300 p-1"
                                            >
                                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                                </svg>
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <svg className="w-16 h-16 text-gray-600 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                        </svg>
                        <h3 className="text-lg font-medium text-white mb-2">No records found</h3>
                        <p className="text-gray-400">
                            {records.length === 0
                                ? 'Start by logging your first consumption data.'
                                : 'No records match the current filters.'}
                        </p>
                    </div>
                )}
            </div>

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="modal-overlay" onClick={() => setDeleteId(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <div className="text-center">
                            <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
                                <svg className="w-8 h-8 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                                </svg>
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">Delete Record</h3>
                            <p className="text-gray-400 mb-6">
                                Are you sure you want to delete this consumption record? This action cannot be undone.
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={() => setDeleteId(null)}
                                    className="btn btn-secondary"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={() => handleDelete(deleteId)}
                                    className="btn bg-red-600 hover:bg-red-500 text-white"
                                >
                                    Delete
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Records;
