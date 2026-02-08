import { useState, useEffect } from 'react';
import { dashboardAPI } from '../services/api';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';
import { Line, Pie, Bar } from 'react-chartjs-2';

ChartJS.register(
    CategoryScale,
    LinearScale,
    PointElement,
    LineElement,
    BarElement,
    ArcElement,
    Title,
    Tooltip,
    Legend,
    Filler
);

const Dashboard = () => {
    const [stats, setStats] = useState(null);
    const [comparison, setComparison] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

    useEffect(() => {
        fetchData();
    }, [selectedYear]);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [statsRes, comparisonRes] = await Promise.all([
                dashboardAPI.getStats({ year: selectedYear }),
                dashboardAPI.getComparison(),
            ]);
            setStats(statsRes.data);
            setComparison(comparisonRes.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data:', error);
        } finally {
            setLoading(false);
        }
    };

    const departmentColors = {
        HOSTEL: '#10B981',
        CANTEEN: '#F59E0B',
        ADMIN: '#3B82F6',
        LABS: '#8B5CF6',
        TRANSPORT: '#EF4444',
    };

    const departmentNames = {
        HOSTEL: 'Hostel',
        CANTEEN: 'Canteen',
        ADMIN: 'Administration',
        LABS: 'Laboratories',
        TRANSPORT: 'Transport',
    };

    // Pie Chart Data
    const pieChartData = {
        labels: Object.keys(stats?.department_breakdown || {}).map(
            (key) => departmentNames[key] || key
        ),
        datasets: [
            {
                data: Object.values(stats?.department_breakdown || {}),
                backgroundColor: Object.keys(stats?.department_breakdown || {}).map(
                    (key) => departmentColors[key] || '#6B7280'
                ),
                borderWidth: 0,
                hoverOffset: 10,
            },
        ],
    };

    // Line Chart Data (Monthly Trend)
    const lineChartData = {
        labels: stats?.monthly_trend?.map((item) => {
            if (!item.month) return '';
            const parts = item.month.split('-');
            if (parts.length !== 2) return item.month;
            const [year, month] = parts;
            const date = new Date(parseInt(year), parseInt(month) - 1);
            return !isNaN(date.getTime())
                ? date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' })
                : item.month;
        }) || [],
        datasets: [
            {
                label: 'Total Emissions',
                data: stats?.monthly_trend?.map((item) => item.total_emissions) || [],
                borderColor: '#10B981',
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                fill: true,
                tension: 0.4,
                pointRadius: 4,
                pointBackgroundColor: '#10B981',
            },
        ],
    };

    // Bar Chart Data (Emission Sources)
    const barChartData = {
        labels: ['Electricity', 'Fuel', 'Water', 'Waste'],
        datasets: [
            {
                label: 'Emissions (kg CO2e)',
                data: [
                    stats?.electricity_emissions || 0,
                    stats?.fuel_emissions || 0,
                    stats?.water_emissions || 0,
                    stats?.waste_emissions || 0,
                ],
                backgroundColor: [
                    'rgba(59, 130, 246, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(139, 92, 246, 0.8)',
                ],
                borderRadius: 8,
                borderWidth: 0,
            },
        ],
    };

    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false,
            },
        },
        scales: {
            x: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                },
                ticks: {
                    color: '#94A3B8',
                },
            },
            y: {
                grid: {
                    color: 'rgba(255, 255, 255, 0.05)',
                },
                ticks: {
                    color: '#94A3B8',
                },
            },
        },
    };

    const pieOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'right',
                labels: {
                    color: '#E2E8F0',
                    padding: 15,
                    font: {
                        size: 12,
                    },
                },
            },
        },
    };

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
                    <h1 className="text-3xl font-bold text-white mb-2">Dashboard</h1>
                    <p className="text-gray-400">Monitor your institute's carbon footprint</p>
                </div>
                <div className="flex items-center gap-4">
                    <select
                        value={selectedYear}
                        onChange={(e) => setSelectedYear(Number(e.target.value))}
                        className="select w-32"
                    >
                        {[2024, 2025, 2026].map((year) => (
                            <option key={year} value={year}>
                                {year}
                            </option>
                        ))}
                    </select>
                    <button onClick={fetchData} className="btn btn-secondary">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Refresh
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div className="stat-card">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-gray-400 text-sm font-medium">Total Emissions</span>
                        <div className="w-10 h-10 rounded-lg bg-primary-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {(stats?.total_emissions / 1000).toFixed(1)}
                        <span className="text-lg text-gray-500 ml-1">t CO₂e</span>
                    </p>
                    <p className="text-sm text-gray-500 mt-1">{stats?.record_count || 0} records logged</p>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-gray-400 text-sm font-medium">Electricity</span>
                        <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {(stats?.electricity_emissions / 1000).toFixed(1)}
                        <span className="text-lg text-gray-500 ml-1">t CO₂e</span>
                    </p>
                    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-3">
                        <div
                            className="bg-blue-500 h-1.5 rounded-full"
                            style={{
                                width: `${Math.min(100, (stats?.electricity_emissions / stats?.total_emissions) * 100 || 0)}%`,
                            }}
                        />
                    </div>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-gray-400 text-sm font-medium">Fuel</span>
                        <div className="w-10 h-10 rounded-lg bg-amber-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {(stats?.fuel_emissions / 1000).toFixed(1)}
                        <span className="text-lg text-gray-500 ml-1">t CO₂e</span>
                    </p>
                    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-3">
                        <div
                            className="bg-amber-500 h-1.5 rounded-full"
                            style={{
                                width: `${Math.min(100, (stats?.fuel_emissions / stats?.total_emissions) * 100 || 0)}%`,
                            }}
                        />
                    </div>
                </div>

                <div className="stat-card">
                    <div className="flex items-center justify-between mb-3">
                        <span className="text-gray-400 text-sm font-medium">Water & Waste</span>
                        <div className="w-10 h-10 rounded-lg bg-violet-500/20 flex items-center justify-center">
                            <svg className="w-5 h-5 text-violet-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
                            </svg>
                        </div>
                    </div>
                    <p className="text-3xl font-bold text-white">
                        {((stats?.water_emissions + stats?.waste_emissions) / 1000).toFixed(1)}
                        <span className="text-lg text-gray-500 ml-1">t CO₂e</span>
                    </p>
                    <div className="w-full bg-gray-700 rounded-full h-1.5 mt-3">
                        <div
                            className="bg-violet-500 h-1.5 rounded-full"
                            style={{
                                width: `${Math.min(100, ((stats?.water_emissions + stats?.waste_emissions) / stats?.total_emissions) * 100 || 0)}%`,
                            }}
                        />
                    </div>
                </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                {/* Monthly Trend */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-white mb-4">Monthly Emission Trend</h3>
                    <div className="chart-container">
                        {stats?.monthly_trend?.length > 0 ? (
                            <Line data={lineChartData} options={chartOptions} />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No trend data available
                            </div>
                        )}
                    </div>
                </div>

                {/* Department Breakdown */}
                <div className="card">
                    <h3 className="text-lg font-semibold text-white mb-4">Emissions by Department</h3>
                    <div className="chart-container">
                        {Object.keys(stats?.department_breakdown || {}).length > 0 ? (
                            <Pie data={pieChartData} options={pieOptions} />
                        ) : (
                            <div className="flex items-center justify-center h-full text-gray-500">
                                No department data available
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Emission Sources Bar Chart */}
            <div className="card mb-8">
                <h3 className="text-lg font-semibold text-white mb-4">Emissions by Source</h3>
                <div className="chart-container">
                    <Bar data={barChartData} options={chartOptions} />
                </div>
            </div>

            {/* Department Comparison Table */}
            <div className="card">
                <h3 className="text-lg font-semibold text-white mb-4">Department Comparison</h3>
                {comparison.length > 0 ? (
                    <div className="overflow-x-auto">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Department</th>
                                    <th>Total Emissions</th>
                                    <th>Electricity</th>
                                    <th>Fuel</th>
                                    <th>Water</th>
                                    <th>Waste</th>
                                </tr>
                            </thead>
                            <tbody>
                                {comparison.map((dept) => (
                                    <tr key={dept.department}>
                                        <td>
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded-full"
                                                    style={{ backgroundColor: departmentColors[dept.department] }}
                                                />
                                                <span className="font-medium text-white">{dept.department_name}</span>
                                            </div>
                                        </td>
                                        <td className="text-white font-semibold">
                                            {(dept.total_emissions / 1000).toFixed(2)} t
                                        </td>
                                        <td className="text-gray-300">
                                            {(dept.electricity_emissions / 1000).toFixed(2)} t
                                        </td>
                                        <td className="text-gray-300">
                                            {(dept.fuel_emissions / 1000).toFixed(2)} t
                                        </td>
                                        <td className="text-gray-300">
                                            {(dept.water_emissions / 1000).toFixed(2)} t
                                        </td>
                                        <td className="text-gray-300">
                                            {(dept.waste_emissions / 1000).toFixed(2)} t
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                ) : (
                    <p className="text-gray-500 text-center py-8">
                        No department data available. Start by logging consumption data.
                    </p>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
