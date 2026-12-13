import { formatCurrency } from '../../lib/formatters';
import { useFinanceStore } from '../../store/useFinanceStore';

const getYearMonth = (dateString: string): string => dateString.slice(0, 7);

export const SummaryCards = () => {
    const { transactions } = useFinanceStore();

    const totalCredits = transactions
        .filter((t) => t.type === 'CREDIT')
        .reduce((acc, curr) => acc + curr.amount, 0);

    const totalDebits = transactions
        .filter((t) => t.type === 'DEBIT')
        .reduce((acc, curr) => acc + curr.amount, 0);

    const netWorth = totalCredits - totalDebits + 1200000; // Base savings + cashflow

    // Compute Monthly Income & Expense for the latest active month (or current calendar month)
    const now = new Date();
    const currentMonthKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const hasCurrentMonth = transactions.some((t) => getYearMonth(t.date) === currentMonthKey);
    const activeMonthKey = hasCurrentMonth
        ? currentMonthKey
        : transactions.reduce((latest, t) => {
            const ym = getYearMonth(t.date);
            return ym > latest ? ym : latest;
        }, currentMonthKey);

    const monthlyTransactions = transactions.filter((t) => getYearMonth(t.date) === activeMonthKey);

    const monthlyIncome = monthlyTransactions
        .filter((t) => t.type === 'CREDIT')
        .reduce((acc, curr) => acc + curr.amount, 0);

    const monthlyExpenses = monthlyTransactions
        .filter((t) => t.type === 'DEBIT')
        .reduce((acc, curr) => acc + curr.amount, 0);

    const spentPercentage = monthlyIncome > 0
        ? Math.round((monthlyExpenses / monthlyIncome) * 100)
        : 0;
    const progressWidth = monthlyIncome > 0
        ? Math.min((monthlyExpenses / monthlyIncome) * 100, 100)
        : 0;

    return (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Net Worth</p>
                    <span className="p-1.5 bg-green-50 text-green-600 rounded-lg text-xs font-bold">+12.5%</span>
                </div>
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{formatCurrency(netWorth)}</h3>
                <p className="text-slate-400 text-xs font-medium mt-2">Total assets balance</p>
            </div>

            <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Monthly Income</p>
                </div>
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{formatCurrency(monthlyIncome)}</h3>
                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-slate-500 bg-slate-50 py-1.5 px-3 rounded-full w-fit">
                    <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                    Next payout in 18 days
                </div>
            </div>

            <div className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-2">
                    <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Monthly Expense</p>
                </div>
                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight">{formatCurrency(monthlyExpenses)}</h3>
                <div className="w-full bg-slate-100 h-2 rounded-full mt-4 overflow-hidden">
                    <div
                        className="bg-black h-2 rounded-full transition-all duration-1000"
                        style={{ width: `${progressWidth}%` }}
                    />
                </div>
                <p className="text-right text-xs text-slate-400 mt-2 font-medium">
                    {monthlyIncome > 0
                        ? `${spentPercentage}% of income spent`
                        : monthlyExpenses > 0
                            ? 'No monthly income recorded'
                            : 'No expenses recorded'}
                </p>
            </div>
        </div>
    );
};
