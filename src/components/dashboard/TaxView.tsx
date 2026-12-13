import { useState } from 'react';
import { calculateTax } from '../../lib/taxCalculator';
import { formatCurrency } from '../../lib/formatters';
import { useFinanceStore } from '../../store/useFinanceStore';
import { Info, Download } from 'lucide-react';

export const TaxView = () => {
    const { profile, updateProfile } = useFinanceStore();
    const [isEditingIncome, setIsEditingIncome] = useState(false);
    const taxData = calculateTax(profile.annualIncome);

    const handleDownloadReport = () => {
        const lines = [
            'ArthaView - Tax Optimizer Report (FY 2025-26 New Regime)',
            '========================================================',
            `Gross Annual Income : ${formatCurrency(taxData.grossIncome)}`,
            `Standard Deduction  : -${formatCurrency(taxData.standardDeduction)}`,
            `Taxable Income      : ${formatCurrency(taxData.taxableIncome)}`,
            `Base Slab Tax       : ${formatCurrency(taxData.totalTax)}`,
            `Section 87A Rebate  : -${formatCurrency(taxData.rebate87A)}`,
            `Net Payable Tax     : ${formatCurrency(taxData.effectiveTax)}`,
        ];
        const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'arthaview-tax-report-fy25-26.txt';
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h3 className="text-xl font-bold text-slate-900">Tax Optimizer</h3>
                    <p className="text-xs text-slate-500 mt-1">FY 2025-26 • New Regime (Default)</p>
                </div>
                <button
                    type="button"
                    onClick={() => setIsEditingIncome((prev) => !prev)}
                    title="Edit Gross Annual Income"
                    className="bg-indigo-50 hover:bg-indigo-100 text-indigo-600 p-2 rounded-lg transition-colors"
                >
                    <Info size={20} />
                </button>
            </div>

            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="flex items-center justify-between gap-1">
                            <p className="text-[10px] text-slate-500 uppercase font-bold">Gross Annual Income</p>
                            <button
                                type="button"
                                onClick={() => setIsEditingIncome((prev) => !prev)}
                                className="text-[10px] font-bold text-indigo-600 hover:underline"
                            >
                                {isEditingIncome ? 'Done' : 'Edit'}
                            </button>
                        </div>
                        {isEditingIncome ? (
                            <input
                                type="number"
                                min="0"
                                step="50000"
                                value={profile.annualIncome}
                                onChange={(e) => {
                                    const next = Number(e.target.value);
                                    if (Number.isFinite(next) && next >= 0) {
                                        updateProfile({ annualIncome: next });
                                    }
                                }}
                                className="mt-1 w-full bg-white border border-slate-300 rounded-lg px-2 py-1 text-sm font-bold text-slate-900 focus:outline-none focus:border-black"
                            />
                        ) : (
                            <p className="text-lg font-bold mt-1 text-slate-900">{formatCurrency(taxData.grossIncome)}</p>
                        )}
                    </div>
                    <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                        <p className="text-[10px] text-indigo-600 uppercase font-bold">Net Payable Tax</p>
                        <p className="text-lg font-bold mt-1 text-indigo-900">{formatCurrency(taxData.effectiveTax)}</p>
                    </div>
                </div>

                <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Standard Deduction</span>
                        <span className="text-emerald-600 font-medium">-{formatCurrency(taxData.standardDeduction)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                        <span className="text-slate-500">Section 87A Rebate</span>
                        <span className="text-emerald-600 font-medium">-{formatCurrency(taxData.rebate87A)}</span>
                    </div>
                    <div className="flex justify-between text-sm pt-3 border-t border-slate-200">
                        <span className="text-slate-500">Taxable Income</span>
                        <span className="font-bold text-slate-900">{formatCurrency(taxData.taxableIncome)}</span>
                    </div>
                </div>

                {taxData.taxableIncome <= 1200000 && (
                    <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4 flex items-start gap-3">
                        <div className="w-5 h-5 rounded-full bg-emerald-100 shrink-0 flex items-center justify-center text-[10px] font-bold text-emerald-600">🎉</div>
                        <p className="text-xs text-emerald-700 leading-relaxed">
                            Great news! Your taxable income is within the 87A rebate limit. You pay <span className="font-bold underline">Zero Income Tax</span> for this year.
                        </p>
                    </div>
                )}

                <button
                    type="button"
                    onClick={handleDownloadReport}
                    className="w-full bg-slate-900 text-white rounded-xl py-3 text-sm font-bold hover:bg-slate-800 transition-colors shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2"
                >
                    <Download size={16} />
                    Download Tax Report
                </button>
            </div>
        </div>
    );
};
