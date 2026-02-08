import { useState } from 'react';
import { reportAPI, dashboardAPI } from '../services/api';

const Reports = () => {
    const [loading, setLoading] = useState(false);
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
    const [stats, setStats] = useState(null);
    const [previewLoading, setPreviewLoading] = useState(false);

    const handlePreview = async () => {
        try {
            setPreviewLoading(true);
            const response = await dashboardAPI.getStats({ year: selectedYear });
            setStats(response.data);
        } catch (error) {
            console.error('Failed to fetch preview:', error);
        } finally {
            setPreviewLoading(false);
        }
    };

    const handleDownload = async () => {
        try {
            setLoading(true);
            const response = await reportAPI.downloadPDF({ year: selectedYear });

            // Create blob and download
            const blob = new Blob([response.data], { type: 'application/pdf' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = `carbon_report_${selectedYear}.pdf`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Failed to download report:', error);
        } finally {
            setLoading(false);
        }
    };

    const departmentNames = {
        HOSTEL: 'Hostel',
        CANTEEN: 'Canteen',
        ADMIN: 'Administration',
        LABS: 'Laboratories',
        TRANSPORT: 'Transport',
    };

    return (
        <div className="max-w-4xl mx-auto animate-fade-in">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Sustainability Reports</h1>
                <p className="text-gray-400">
                    Generate and download detailed carbon footprint reports for your institute
                </p>
            </div>

            {/* Report Configuration */}
            <div className="card mb-6">
                <h2 className="text-lg font-semibold text-white mb-4">Report Configuration</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                        <label className="label">Select Year</label>
                        <select
                            value={selectedYear}
                            onChange={(e) => {
                                setSelectedYear(Number(e.target.value));
                                setStats(null);
                            }}
                            className="select"
                        >
                            {[2024, 2025, 2026].map((year) => (
                                <option key={year} value={year}>
                                    {year}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="flex items-end gap-3">
                        <button
                            onClick={handlePreview}
                            disabled={previewLoading}
                            className="btn btn-secondary flex-1"
                        >
                            {previewLoading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Loading...
                                </span>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                    </svg>
                                    Preview Data
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Preview Section */}
            {stats && (
                <div className="card mb-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold text-white">Report Preview - {selectedYear}</h2>
                        <span className="text-sm text-gray-400">{stats.record_count} records found</span>
                    </div>

                    {/* Summary */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <div className="p-4 rounded-lg bg-primary-500/10 border border-primary-500/30">
                            <p className="text-sm text-gray-400">Total Emissions</p>
                            <p className="text-xl font-bold text-white">
                                {(stats.total_emissions / 1000).toFixed(2)} t
                            </p>
                        </div>
                        <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                            <p className="text-sm text-gray-400">Electricity</p>
                            <p className="text-xl font-bold text-white">
                                {(stats.electricity_emissions / 1000).toFixed(2)} t
                            </p>
                        </div>
                        <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/30">
                            <p className="text-sm text-gray-400">Fuel</p>
                            <p className="text-xl font-bold text-white">
                                {(stats.fuel_emissions / 1000).toFixed(2)} t
                            </p>
                        </div>
                        <div className="p-4 rounded-lg bg-violet-500/10 border border-violet-500/30">
                            <p className="text-sm text-gray-400">Water & Waste</p>
                            <p className="text-xl font-bold text-white">
                                {((stats.water_emissions + stats.waste_emissions) / 1000).toFixed(2)} t
                            </p>
                        </div>
                    </div>

                    {/* Department Breakdown */}
                    <div className="mb-6">
                        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                            Department Breakdown
                        </h3>
                        <div className="space-y-3">
                            {Object.entries(stats.department_breakdown || {}).map(([dept, emissions]) => {
                                const percentage = stats.total_emissions > 0
                                    ? (emissions / stats.total_emissions) * 100
                                    : 0;
                                return (
                                    <div key={dept}>
                                        <div className="flex justify-between mb-1">
                                            <span className="text-gray-300">
                                                {departmentNames[dept] || dept}
                                            </span>
                                            <span className="text-white font-medium">
                                                {(emissions / 1000).toFixed(2)} t ({percentage.toFixed(1)}%)
                                            </span>
                                        </div>
                                        <div className="w-full bg-gray-700 rounded-full h-2">
                                            <div
                                                className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                                                style={{ width: `${percentage}%` }}
                                            />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Monthly Trend Summary */}
                    {stats.monthly_trend?.length > 0 && (
                        <div>
                            <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wide mb-3">
                                Monthly Trend
                            </h3>
                            <div className="flex flex-wrap gap-2">
                                {stats.monthly_trend.map((month) => (
                                    <div
                                        key={month.month}
                                        className="px-3 py-2 rounded-lg bg-white/5 border border-white/10"
                                    >
                                        <p className="text-xs text-gray-400">{month.month}</p>
                                        <p className="text-sm font-medium text-white">
                                            {(month.total_emissions / 1000).toFixed(2)} t
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Download Section */}
            <div className="card">
                <div className="flex flex-col md:flex-row items-center gap-6">
                    <div className="flex-shrink-0">
                        <div className="w-20 h-20 rounded-2xl bg-red-500/20 flex items-center justify-center">
                            <svg className="w-10 h-10 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                        </div>
                    </div>
                    <div className="flex-1 text-center md:text-left">
                        <h3 className="text-xl font-semibold text-white mb-2">
                            Download PDF Report
                        </h3>
                        <p className="text-gray-400 mb-4">
                            Generate a comprehensive sustainability report including emission summaries,
                            department comparisons, and actionable recommendations for reducing your
                            institute's carbon footprint.
                        </p>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-500">
                            <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                Executive Summary
                            </span>
                            <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                Department Analysis
                            </span>
                            <span className="flex items-center gap-1">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                                </svg>
                                Recommendations
                            </span>
                        </div>
                    </div>
                    <div className="flex-shrink-0">
                        <button
                            onClick={handleDownload}
                            disabled={loading}
                            className="btn btn-primary py-4 px-8"
                        >
                            {loading ? (
                                <span className="flex items-center gap-2">
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    Generating...
                                </span>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                    </svg>
                                    Download PDF
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>

            {/* Report Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                <div className="card text-center">
                    <div className="w-12 h-12 rounded-xl bg-primary-500/20 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                        </svg>
                    </div>
                    <h4 className="font-medium text-white mb-1">Data Visualization</h4>
                    <p className="text-sm text-gray-400">
                        Charts and graphs for easy understanding
                    </p>
                </div>
                <div className="card text-center">
                    <div className="w-12 h-12 rounded-xl bg-accent-500/20 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6 text-accent-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
                        </svg>
                    </div>
                    <h4 className="font-medium text-white mb-1">Detailed Breakdown</h4>
                    <p className="text-sm text-gray-400">
                        Source-wise and department-wise analysis
                    </p>
                </div>
                <div className="card text-center">
                    <div className="w-12 h-12 rounded-xl bg-amber-500/20 flex items-center justify-center mx-auto mb-3">
                        <svg className="w-6 h-6 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                    </div>
                    <h4 className="font-medium text-white mb-1">Smart Recommendations</h4>
                    <p className="text-sm text-gray-400">
                        Actionable tips to reduce emissions
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Reports;
