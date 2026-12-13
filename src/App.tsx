import { useState } from 'react';
import { LayoutDashboard, Wallet, ReceiptText, PieChart, TrendingUp, Menu, X, Bell, Plus } from 'lucide-react';
import { SummaryCards } from './components/dashboard/SummaryCards';
import { FinancialCharts } from './components/dashboard/FinancialCharts';
import { AIHealthCard } from './components/dashboard/AIHealthCard';
import { TransactionList } from './components/dashboard/TransactionList';
import { TaxView } from './components/dashboard/TaxView';
import { AddTransactionModal } from './components/dashboard/AddTransactionModal';
import { useFinanceStore } from './store/useFinanceStore';
import { formatCurrency } from './lib/formatters';

type NavTab = 'Dashboard' | 'Transactions' | 'Investments' | 'Taxes' | 'Accounts';

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [activeTab, setActiveTab] = useState<NavTab>('Dashboard');
    const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);

    const { budgets, insights, transactions } = useFinanceStore();

    const navItems: { name: NavTab; icon: typeof LayoutDashboard }[] = [
        { name: 'Dashboard', icon: LayoutDashboard },
        { name: 'Transactions', icon: ReceiptText },
        { name: 'Investments', icon: TrendingUp },
        { name: 'Taxes', icon: PieChart },
        { name: 'Accounts', icon: Wallet },
    ];

    const totalInvested = transactions
        .filter((t) => t.category === 'Investment' || t.category === 'SIP')
        .reduce((sum, t) => sum + t.amount, 0);

    return (
        <div className="flex min-h-screen w-full bg-slate-50 text-slate-900 font-sans selection:bg-black selection:text-white">
            {/* Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={`fixed inset-y-0 left-0 z-30 w-64 transform glass-panel border-r border-slate-200/50 transition-transform duration-300 lg:static lg:inset-auto lg:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
                <div className="flex h-16 items-center justify-between px-6 border-b border-slate-100/10">
                    <h1 className="text-2xl font-bold tracking-tight text-black flex items-center gap-2">
                        <Wallet className="w-8 h-8" />
                        ArthaView
                    </h1>
                    <button className="lg:hidden" onClick={() => setIsSidebarOpen(false)} aria-label="Close menu">
                        <X size={20} />
                    </button>
                </div>
                <nav className="mt-4 px-4 space-y-1">
                    {navItems.map((item) => {
                        const isActive = activeTab === item.name;
                        return (
                            <button
                                key={item.name}
                                type="button"
                                onClick={() => {
                                    setActiveTab(item.name);
                                    setIsSidebarOpen(false);
                                }}
                                className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${isActive ? 'bg-black text-white shadow-lg shadow-black/20' : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900'}`}
                            >
                                <item.icon size={18} />
                                {item.name}
                            </button>
                        );
                    })}
                </nav>
            </aside>

            {/* Main Content */}
            <div className="flex flex-1 flex-col min-w-0">
                {/* Header */}
                <header className="flex h-16 items-center justify-between glass-panel border-b border-slate-200/50 px-6 sticky top-0 z-10">
                    <div className="flex items-center gap-4">
                        <button className="lg:hidden" onClick={() => setIsSidebarOpen(true)} aria-label="Open menu">
                            <Menu size={20} />
                        </button>
                        <h2 className="text-lg font-semibold lg:block hidden">
                            {activeTab === 'Dashboard' ? 'Namaste, Aryan' : activeTab}
                        </h2>
                        <h2 className="text-lg font-semibold lg:hidden">{activeTab}</h2>
                    </div>
                    <div className="flex items-center gap-4 relative">
                        <button
                            onClick={() => setIsAddModalOpen(true)}
                            className="hidden md:flex items-center gap-2 bg-black hover:bg-slate-800 text-white px-5 py-2.5 rounded-full text-sm font-semibold transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
                        >
                            <Plus size={18} />
                            Add Transaction
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsNotificationsOpen((prev) => !prev)}
                            aria-label="Notifications"
                            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-full transition-colors relative"
                        >
                            <Bell size={20} />
                            {insights.length > 0 && (
                                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-emerald-500" />
                            )}
                        </button>

                        {isNotificationsOpen && (
                            <div className="absolute right-0 top-14 w-80 bg-white rounded-2xl border border-slate-200 shadow-xl p-4 z-30">
                                <div className="flex items-center justify-between mb-3">
                                    <h4 className="text-sm font-bold text-slate-900">Smart Alerts</h4>
                                    <button
                                        type="button"
                                        onClick={() => setIsNotificationsOpen(false)}
                                        className="text-xs text-slate-400 hover:text-slate-700"
                                    >
                                        Close
                                    </button>
                                </div>
                                <div className="space-y-2">
                                    {insights.map((insight) => (
                                        <div key={insight.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-600">
                                            {insight.message}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="flex items-center gap-3 pl-4 border-l border-slate-200">
                            <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center text-xs font-bold text-slate-700 border border-white shadow-sm">AB</div>
                            <span className="text-sm font-semibold text-slate-700 hidden md:block">Aryan B.Kumar</span>
                        </div>
                    </div>
                </header>

                {/* Active View */}
                <main className="flex-1 overflow-auto p-6 md:p-8 space-y-8">
                    {activeTab === 'Dashboard' && (
                        <>
                            <SummaryCards />
                            <FinancialCharts />
                            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                                <div className="lg:col-span-2">
                                    <TransactionList />
                                </div>
                                <div className="space-y-6">
                                    <AIHealthCard />
                                    <TaxView />
                                </div>
                            </div>
                        </>
                    )}

                    {activeTab === 'Transactions' && (
                        <TransactionList initialShowAll title="All Transactions" />
                    )}

                    {activeTab === 'Investments' && (
                        <div className="space-y-6">
                            <div className="glass-card rounded-2xl p-6">
                                <p className="text-slate-500 text-sm font-medium uppercase tracking-wider">Total Invested (SIP & Investments)</p>
                                <h3 className="text-4xl font-extrabold text-slate-900 tracking-tight mt-2">{formatCurrency(totalInvested)}</h3>
                                <p className="text-slate-400 text-xs font-medium mt-2">Across recorded SIP and Investment transactions</p>
                            </div>
                            <TransactionList
                                initialShowAll
                                categoryFilter={['Investment', 'SIP']}
                                title="Investment & SIP Activity"
                            />
                        </div>
                    )}

                    {activeTab === 'Taxes' && (
                        <div className="max-w-xl">
                            <TaxView />
                        </div>
                    )}

                    {activeTab === 'Accounts' && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="glass-card rounded-2xl p-6 space-y-4">
                                <h3 className="text-lg font-bold text-slate-900">Monthly Budgets</h3>
                                <div className="space-y-4">
                                    {budgets.map((budget) => {
                                        const pct = budget.limit > 0 ? Math.min(Math.round((budget.spent / budget.limit) * 100), 100) : 0;
                                        const overLimit = budget.spent > budget.limit;
                                        return (
                                            <div key={budget.category} className="space-y-1.5">
                                                <div className="flex justify-between text-sm">
                                                    <span className="font-semibold text-slate-800">{budget.category}</span>
                                                    <span className={`font-mono text-xs ${overLimit ? 'text-red-600 font-bold' : 'text-slate-500'}`}>
                                                        {formatCurrency(budget.spent)} / {formatCurrency(budget.limit)}
                                                    </span>
                                                </div>
                                                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                                    <div
                                                        className={`h-2 rounded-full ${overLimit ? 'bg-red-500' : 'bg-black'}`}
                                                        style={{ width: `${pct}%` }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                            <AIHealthCard />
                        </div>
                    )}
                </main>
            </div>

            {/* Floating Add Button for Mobile */}
            <button
                onClick={() => setIsAddModalOpen(true)}
                aria-label="Add Transaction"
                className="md:hidden fixed bottom-6 right-6 h-14 w-14 bg-black rounded-full shadow-2xl flex items-center justify-center text-white z-40 hover:scale-110 transition-transform shadow-black/30"
            >
                <Plus size={24} />
            </button>

            <AddTransactionModal
                isOpen={isAddModalOpen}
                onClose={() => setIsAddModalOpen(false)}
            />
        </div>
    );
}

export default App;
