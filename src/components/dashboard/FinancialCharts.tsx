import React from 'react';
import {
    AreaChart,
    Area,
    XAxis,
    YAxis,
    CartesianGrid,
    Tooltip,
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    BarChart,
    Bar,
    Legend
} from 'recharts';
import { useFinanceStore } from '../../store/useFinanceStore';
import { formatCurrency } from '../../lib/formatters';

const CATEGORY_COLORS: Record<string, string> = {
    Food: '#1e293b',
    Rent: '#0f172a',
    'UPI/Misc': '#94a3b8',
    Investment: '#334155',
    SIP: '#000000',
    Shopping: '#cbd5e1',
    Entertainment: '#64748b',
    Health: '#475569',
    Transport: '#3b82f6',
};

const parseYearMonth = (dateString: string): { year: number; month: number } | null => {
    const parts = dateString.split('-');
    if (parts.length < 2) return null;
    const year = Number(parts[0]);
    const month = Number(parts[1]) - 1;
    if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
    return { year, month };
};

export const FinancialCharts = () => {
    const { transactions } = useFinanceStore();

    // Group transactions by year-month for the last 6 months up to the latest activity (or today)
    const areaData = React.useMemo(() => {
        const now = new Date();
        let anchorYear = now.getFullYear();
        let anchorMonth = now.getMonth();

        for (const t of transactions) {
            const ym = parseYearMonth(t.date);
            if (!ym) continue;
            if (ym.year > anchorYear || (ym.year === anchorYear && ym.month > anchorMonth)) {
                anchorYear = ym.year;
                anchorMonth = ym.month;
            }
        }

        // If all demo transactions are older than the current window, anchor to the latest transaction month
        const hasTxnInCurrentWindow = transactions.some((t) => {
            const ym = parseYearMonth(t.date);
            if (!ym) return false;
            const diff = (now.getFullYear() - ym.year) * 12 + (now.getMonth() - ym.month);
            return diff >= 0 && diff < 6;
        });

        if (!hasTxnInCurrentWindow && transactions.length > 0) {
            let latest = { year: 0, month: 0 };
            for (const t of transactions) {
                const ym = parseYearMonth(t.date);
                if (ym && (ym.year > latest.year || (ym.year === latest.year && ym.month > latest.month))) {
                    latest = ym;
                }
            }
            if (latest.year > 0) {
                anchorYear = latest.year;
                anchorMonth = latest.month;
            }
        }

        const last6Months = Array.from({ length: 6 }, (_, i) => {
            const d = new Date(anchorYear, anchorMonth - (5 - i), 1);
            return {
                year: d.getFullYear(),
                month: d.getMonth(),
                label: d.toLocaleString('default', { month: 'short' }),
            };
        });

        return last6Months.map(({ year, month, label }) => {
            const monthlyTxns = transactions.filter((t) => {
                const ym = parseYearMonth(t.date);
                return ym !== null && ym.year === year && ym.month === month;
            });

            return {
                name: label,
                income: monthlyTxns.filter((t) => t.type === 'CREDIT').reduce((acc, t) => acc + t.amount, 0),
                spend: monthlyTxns.filter((t) => t.type === 'DEBIT').reduce((acc, t) => acc + t.amount, 0),
            };
        });
    }, [transactions]);

    // Calculate categorical spending for Pie Chart
    const pieData = React.useMemo(() => {
        const spendingByCategory = transactions
            .filter((t) => t.type === 'DEBIT')
            .reduce((acc, t) => {
                acc[t.category] = (acc[t.category] || 0) + t.amount;
                return acc;
            }, {} as Record<string, number>);

        return Object.entries(spendingByCategory)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [transactions]);

    if (transactions.length === 0) {
        return (
            <div className="mt-8 p-6 rounded-2xl border border-dashed border-slate-300 text-center text-slate-500 bg-white/50">
                <p>Add transactions to visualize your financial data.</p>
            </div>
        );
    }

    return (
        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {/* Area Chart: Income vs Expense Trend */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 flex flex-col">
                <h3 className="text-lg font-bold text-slate-900 mb-6 flex items-center justify-between">
                    Income vs Expense Trends
                    <span className="text-xs font-normal text-slate-500">Last 6 Months</span>
                </h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={areaData}>
                            <defs>
                                <linearGradient id="colorIncome" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#000000" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#000000" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.1} />
                                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val / 1000}k`} />
                            <Tooltip
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                itemStyle={{ color: '#0f172a' }}
                            />
                            <Legend />
                            <Area name="Income" type="monotone" dataKey="income" stroke="#000000" fillOpacity={1} fill="url(#colorIncome)" strokeWidth={2} activeDot={{ r: 6, fill: '#000000' }} isAnimationActive={false} />
                            <Area name="Expense" type="monotone" dataKey="spend" stroke="#EF4444" fillOpacity={1} fill="url(#colorSpend)" strokeWidth={2} activeDot={{ r: 6, fill: '#EF4444' }} isAnimationActive={false} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Pie Chart: Expense Distribution */}
            <div className="glass-card rounded-2xl p-6 flex flex-col">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Expense Distribution</h3>
                <div style={{ width: '100%', height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={pieData}
                                cx="50%"
                                cy="50%"
                                innerRadius={60}
                                outerRadius={80}
                                paddingAngle={5}
                                dataKey="value"
                                isAnimationActive={false}
                            >
                                {pieData.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={CATEGORY_COLORS[entry.name] || '#6366F1'} />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ backgroundColor: '#1e293b', border: 'none', borderRadius: '12px' }}
                                itemStyle={{ color: '#fff' }}
                            />
                        </PieChart>
                    </ResponsiveContainer>
                </div>
                <div className="mt-4 grid grid-cols-2 gap-2">
                    {pieData.map((item) => (
                        <div key={item.name} className="flex items-center gap-2">
                            <div className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: CATEGORY_COLORS[item.name] || '#6366F1' }} />
                            <span className="text-xs text-slate-600 truncate">{item.name}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* Bar Chart: Monthly Income vs Expense Comparison */}
            <div className="lg:col-span-2 glass-card rounded-2xl p-6 flex flex-col">
                <h3 className="text-lg font-bold text-slate-900 mb-6">Monthly Income vs Expense</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={areaData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val / 1000}k`} />
                            <Tooltip
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                            />
                            <Legend />
                            <Bar name="Income" dataKey="income" fill="#000000" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                            <Bar name="Expense" dataKey="spend" fill="#EF4444" radius={[4, 4, 0, 0]} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            {/* Bar Chart: Monthly Averages */}
            <div className="glass-card rounded-2xl p-6 flex flex-col justify-center">
                <h3 className="text-lg font-bold text-slate-900 mb-2">Monthly Averages</h3>
                <p className="text-xs text-slate-500 mb-6">Based on last 6 months</p>
                <div style={{ width: '100%', height: 250 }}>
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[
                            {
                                name: 'Average',
                                avgIncome: Math.round(areaData.reduce((acc, curr) => acc + curr.income, 0) / 6),
                                avgExpense: Math.round(areaData.reduce((acc, curr) => acc + curr.spend, 0) / 6),
                            }
                        ]}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                            <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                            <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val / 1000}k`} />
                            <Tooltip
                                formatter={(value: number) => formatCurrency(value)}
                                contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', color: '#0f172a', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }}
                                cursor={{ fill: 'rgba(0, 0, 0, 0.05)' }}
                            />
                            <Legend />
                            <Bar name="Avg Income" dataKey="avgIncome" fill="#334155" radius={[4, 4, 0, 0]} barSize={40} isAnimationActive={false} />
                            <Bar name="Avg Expense" dataKey="avgExpense" fill="#94a3b8" radius={[4, 4, 0, 0]} barSize={40} isAnimationActive={false} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};
