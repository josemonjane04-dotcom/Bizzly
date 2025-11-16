

import React, { useState } from 'react';
import type { Sale, User, Delivery } from '../types';
import MetricsCard from './MetricsCard';
import SalesForm from './SalesForm';
import SalesHistory from './SalesHistory';
import AISuggestions from './AISuggestions';
import DeliveriesView from './DeliveriesView';
import DeliveryHistoryView from './DeliveryHistoryView';
import { MoneyIcon, CartIcon, ChartBarIcon, CalendarIcon, MenuIcon, XIcon, BizzlyLogo, CalculatorIcon, GlobeAltIcon, TruckIcon, ArchiveIcon } from './Icons';

interface DashboardProps {
  user: User;
  sales: Sale[];
  deliveries: Delivery[];
  onAddSale: (sale: Omit<Sale, 'id' | 'date'>) => void;
  onAddDelivery: (delivery: Omit<Delivery, 'id' | 'deliveryDateTime' | 'status'> & { deliveryDateTime: string }) => void;
  onUpdateDeliveryStatus: (deliveryId: string, status: 'completed' | 'cancelled') => void;
  onLogout: () => void;
}

type ActiveView = 'dashboard' | 'deliveries' | 'deliveryHistory';

// Fix: Moved CalculatorButton component outside of Dashboard to prevent re-definition on every render and fix prop-type errors.
type CalculatorButtonProps = {
  onClick?: () => void;
  children: React.ReactNode;
  className?: string;
};
// FIX: Explicitly typed as React.FC to correctly handle the 'children' prop.
const CalculatorButton: React.FC<CalculatorButtonProps> = ({ onClick, children, className = '' }) => (
  <button onClick={onClick} className={`text-xl font-bold p-4 rounded-lg transition-colors ${className}`}>
    {children}
  </button>
);

const Dashboard: React.FC<DashboardProps> = ({ user, sales, deliveries, onAddSale, onAddDelivery, onUpdateDeliveryStatus, onLogout }) => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isCalculatorOpen, setIsCalculatorOpen] = useState(false);
  const [isConverterOpen, setIsConverterOpen] = useState(false);
  const [activeView, setActiveView] = useState<ActiveView>('dashboard');

  // Calculator State
  const [calcInput, setCalcInput] = useState('0');
  const [operator, setOperator] = useState<string | null>(null);
  const [prevValue, setPrevValue] = useState<number | null>(null);
  const [isNewEntry, setIsNewEntry] = useState(true);

  // Currency Converter State
  const [converterAmount, setConverterAmount] = useState('1');
  const [fromCurrency, setFromCurrency] = useState('USD');
  const [toCurrency, setToCurrency] = useState('MZN');
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);
  const [conversionResult, setConversionResult] = useState<string | null>(null);
  const [isConverting, setIsConverting] = useState(false);
  const [converterError, setConverterError] = useState<string | null>(null);
  const popularCurrencies = ['MZN', 'USD', 'EUR', 'ZAR', 'GBP', 'BRL', 'CNY'];

  // Currency Converter Logic
  const handleConversion = async () => {
    setIsConverting(true);
    setConverterError(null);
    setConversionResult(null);

    if (!converterAmount || isNaN(parseFloat(converterAmount))) {
      setConverterError('Por favor, insira um valor válido.');
      setIsConverting(false);
      return;
    }

    try {
      const response = await fetch(`https://open.er-api.com/v6/latest/${fromCurrency}`);
      if (!response.ok) {
        throw new Error('Não foi possível obter as taxas de câmbio.');
      }
      const data = await response.json();
      if (data.result === 'error') {
        throw new Error(data['error-type'] || 'Erro na API de câmbio.');
      }

      const rate = data.rates[toCurrency];
      if (!rate) {
        throw new Error(`Taxa de câmbio para ${toCurrency} não encontrada.`);
      }

      const amount = parseFloat(converterAmount);
      const result = amount * rate;
      
      setExchangeRate(rate);
      setConversionResult(`${amount.toFixed(2)} ${fromCurrency} = ${result.toFixed(2)} ${toCurrency}`);

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Ocorreu um erro desconhecido.';
      setConverterError(`Erro: ${errorMessage}`);
      console.error("Currency conversion error:", error);
    } finally {
      setIsConverting(false);
    }
  };

  // Calculator Logic
  const handleNumberClick = (num: string) => {
    if (isNewEntry) {
      setCalcInput(num);
      setIsNewEntry(false);
    } else {
      setCalcInput(prev => (prev === '0' ? num : prev + num));
    }
  };

  const handleDecimal = () => {
    if (!calcInput.includes('.')) {
      setCalcInput(prev => prev + '.');
      setIsNewEntry(false);
    }
  };
  
  const handleClear = () => {
    setCalcInput('0');
    setOperator(null);
    setPrevValue(null);
    setIsNewEntry(true);
  };

  const handleOperatorClick = (op: string) => {
    if (operator && prevValue !== null && !isNewEntry) {
      handleEquals();
    }
    setPrevValue(parseFloat(calcInput));
    setOperator(op);
    setIsNewEntry(true);
  };
  
  const handleEquals = () => {
    if (operator && prevValue !== null) {
      const currentValue = parseFloat(calcInput);
      let result = 0;
      switch (operator) {
        case '+': result = prevValue + currentValue; break;
        case '-': result = prevValue - currentValue; break;
        case '*': result = prevValue * currentValue; break;
        case '/': result = prevValue / currentValue; break;
        default: return;
      }
      setCalcInput(String(result));
      setOperator(null);
      setPrevValue(result);
      setIsNewEntry(true);
    }
  };

  const totalEarnings = sales.reduce((sum, sale) => sum + sale.amount, 0);
  const totalSales = sales.length;
  const averageSale = totalSales > 0 ? totalEarnings / totalSales : 0;
  const lastSale = sales.length > 0 ? sales.slice().sort((a, b) => b.date.getTime() - a.date.getTime())[0] : null;

  const NavButton = ({ view, label, icon, currentView, setView }: { view: ActiveView, label: string, icon: React.ReactNode, currentView: ActiveView, setView: (view: ActiveView) => void }) => (
    <li>
      <button
        onClick={() => { setView(view); setIsSidebarOpen(false); }}
        className={`w-full flex items-center p-4 text-base transition-colors ${currentView === view ? 'text-[#388E3C] bg-green-50 border-r-4 border-[#4CAF50] font-semibold' : 'text-gray-700 hover:bg-gray-100'}`}
      >
        {icon}
        {label}
      </button>
    </li>
  );
  
  const getPageTitle = (view: ActiveView) => {
    switch (view) {
        case 'dashboard': return 'Painel Principal';
        case 'deliveries': return 'Agendamentos';
        case 'deliveryHistory': return 'Histórico de Entregas';
        default: return 'Bizzly';
    }
  }


  return (
    <div className="min-h-screen bg-[#F5F5F5]">
      {/* Sidebar Overlay */}
      <div 
        className={`fixed inset-0 bg-black bg-opacity-50 z-40 transition-opacity duration-300 ease-in-out ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsSidebarOpen(false)}
        aria-hidden="true"
      ></div>

      {/* Sidebar Panel */}
      <aside className={`fixed top-0 left-0 z-50 w-64 h-full bg-white shadow-xl transform transition-transform duration-300 ease-in-out ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="p-4 flex justify-between items-center border-b">
          <BizzlyLogo className="h-10 w-auto" />
          <button 
            onClick={() => setIsSidebarOpen(false)} 
            className="p-1 rounded-full text-gray-500 hover:bg-gray-100 hover:text-gray-800"
            aria-label="Fechar menu"
          >
            <XIcon className="h-6 w-6" />
          </button>
        </div>
        <nav className="mt-4">
          <ul>
            <NavButton view="dashboard" label="Painel Principal" icon={<ChartBarIcon className="h-5 w-5 mr-3 text-gray-500" />} currentView={activeView} setView={setActiveView} />
            <NavButton view="deliveries" label="Agendamentos" icon={<TruckIcon className="h-5 w-5 mr-3 text-gray-500" />} currentView={activeView} setView={setActiveView} />
            <NavButton view="deliveryHistory" label="Histórico de Entregas" icon={<ArchiveIcon className="h-5 w-5 mr-3 text-gray-500" />} currentView={activeView} setView={setActiveView} />

            <li><hr className="my-2" /></li>
            
            <li>
                <button
                    onClick={() => { setIsConverterOpen(true); setIsSidebarOpen(false); }}
                    className="w-full flex items-center p-4 text-base text-gray-700 hover:bg-gray-100"
                >
                    <GlobeAltIcon className="h-5 w-5 mr-3 text-gray-500" />
                    Câmbio
                </button>
            </li>
            <li>
                <button
                    onClick={() => { setIsCalculatorOpen(true); setIsSidebarOpen(false); }}
                    className="w-full flex items-center p-4 text-base text-gray-700 hover:bg-gray-100"
                >
                    <CalculatorIcon className="h-5 w-5 mr-3 text-gray-500" />
                    Calcular
                </button>
            </li>

            <li><hr className="my-2" /></li>

            <li className="p-4 text-gray-500">
              Relatórios <span className="text-xs bg-gray-200 text-gray-600 font-semibold rounded-full px-2 py-1 ml-2">Brevemente</span>
            </li>
            <li className="p-4 text-gray-500">
              Definições <span className="text-xs bg-gray-200 text-gray-600 font-semibold rounded-full px-2 py-1 ml-2">Brevemente</span>
            </li>
          </ul>
        </nav>
      </aside>

      {/* Currency Converter Modal */}
      {isConverterOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-md mx-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold text-lg text-[#333333]">Conversor de Moedas</h3>
                <button onClick={() => setIsConverterOpen(false)} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-700">
                  <XIcon className="h-5 w-5" />
                </button>
              </div>
              
              <div className="space-y-4">
                <div>
                  <label htmlFor="amount-converter" className="text-sm font-bold text-gray-600 block">Valor</label>
                  <input
                    id="amount-converter"
                    type="number"
                    value={converterAmount}
                    onChange={(e) => setConverterAmount(e.target.value)}
                    placeholder="1.00"
                    className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
                  />
                </div>

                <div className="flex items-center justify-between space-x-2">
                  <div className="w-full">
                    <label htmlFor="from-currency" className="text-sm font-bold text-gray-600 block">De</label>
                    <select id="from-currency" value={fromCurrency} onChange={e => setFromCurrency(e.target.value)} className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]">
                      {popularCurrencies.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div className="w-full">
                    <label htmlFor="to-currency" className="text-sm font-bold text-gray-600 block">Para</label>
                    <select id="to-currency" value={toCurrency} onChange={e => setToCurrency(e.target.value)} className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]">
                      {popularCurrencies.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                </div>
                
                <button 
                  onClick={handleConversion}
                  disabled={isConverting}
                  className="w-full py-3 px-4 bg-[#4CAF50] hover:bg-[#388E3C] rounded-lg text-white font-bold transition-colors disabled:bg-gray-400"
                >
                  {isConverting ? 'A converter...' : 'Converter'}
                </button>
                
                {converterError && <p className="text-sm text-center text-red-500">{converterError}</p>}
                
                {conversionResult && !isConverting && (
                  <div className="text-center p-4 bg-green-50 border border-green-200 rounded-lg">
                    <p className="text-xl font-bold text-[#388E3C]">{conversionResult}</p>
                    <p className="text-sm text-gray-600 mt-1">Taxa: 1 {fromCurrency} = {exchangeRate?.toFixed(4)} {toCurrency}</p>
                  </div>
                )}

              </div>
            </div>
        </div>
      )}


      {/* Calculator Modal */}
      {isCalculatorOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl p-6 w-full max-w-xs mx-auto">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-lg text-[#333333]">Calculadora</h3>
              <button onClick={() => setIsCalculatorOpen(false)} className="p-1 rounded-full text-gray-400 hover:bg-gray-200 hover:text-gray-700">
                <XIcon className="h-5 w-5" />
              </button>
            </div>
            <div className="bg-gray-100 text-right p-4 rounded-lg mb-4 text-4xl font-mono text-[#333333] break-all">
              {calcInput}
            </div>
            <div className="grid grid-cols-4 gap-2">
              <CalculatorButton onClick={handleClear} className="bg-gray-200 hover:bg-gray-300 text-gray-800 col-span-2">C</CalculatorButton>
              <CalculatorButton onClick={() => handleOperatorClick('/')} className="bg-green-100 hover:bg-green-200 text-[#388E3C]">÷</CalculatorButton>
              <CalculatorButton onClick={() => handleOperatorClick('*')} className="bg-green-100 hover:bg-green-200 text-[#388E3C]">×</CalculatorButton>

              <CalculatorButton onClick={() => handleNumberClick('7')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">7</CalculatorButton>
              <CalculatorButton onClick={() => handleNumberClick('8')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">8</CalculatorButton>
              <CalculatorButton onClick={() => handleNumberClick('9')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">9</CalculatorButton>
              <CalculatorButton onClick={() => handleOperatorClick('-')} className="bg-green-100 hover:bg-green-200 text-[#388E3C]">-</CalculatorButton>
              
              <CalculatorButton onClick={() => handleNumberClick('4')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">4</CalculatorButton>
              <CalculatorButton onClick={() => handleNumberClick('5')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">5</CalculatorButton>
              <CalculatorButton onClick={() => handleNumberClick('6')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">6</CalculatorButton>
              <CalculatorButton onClick={() => handleOperatorClick('+')} className="bg-green-100 hover:bg-green-200 text-[#388E3C]">+</CalculatorButton>

              <CalculatorButton onClick={() => handleNumberClick('1')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">1</CalculatorButton>
              <CalculatorButton onClick={() => handleNumberClick('2')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">2</CalculatorButton>
              <CalculatorButton onClick={() => handleNumberClick('3')} className="bg-gray-100 hover:bg-gray-200 text-gray-800">3</CalculatorButton>
              <CalculatorButton onClick={handleEquals} className="bg-[#4CAF50] hover:bg-[#388E3C] text-white row-span-2">=</CalculatorButton>

              <CalculatorButton onClick={() => handleNumberClick('0')} className="bg-gray-100 hover:bg-gray-200 text-gray-800 col-span-2">0</CalculatorButton>
              <CalculatorButton onClick={handleDecimal} className="bg-gray-100 hover:bg-gray-200 text-gray-800">.</CalculatorButton>
            </div>
          </div>
        </div>
      )}

      <div className="flex flex-col">
        <header className="sticky top-0 z-30 flex flex-wrap justify-between items-center gap-4 p-4 bg-white border-b border-gray-200">
            <div className="flex items-center gap-2">
                <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-md text-gray-600 hover:bg-gray-100 hover:text-gray-900"
                aria-label="Abrir menu"
                >
                    <MenuIcon className="h-6 w-6" />
                </button>
                <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-[#333333]">{getPageTitle(activeView)}</h1>
                    <p className="text-sm text-gray-600 hidden sm:block">Bem-vindo(a) de volta, {user.name}!</p>
                </div>
            </div>
            <button
            onClick={onLogout}
            className="bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded-lg transition-colors text-sm"
            >
            Terminar Sessão
            </button>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">
            {activeView === 'dashboard' && (
                <>
                    <p className="text-gray-600 sm:hidden mb-4">Bem-vindo(a) de volta, {user.name}!</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                        <MetricsCard title="Ganhos no Mês" value={`${totalEarnings.toFixed(2)} MZN`} icon={<MoneyIcon className="h-8 w-8"/>} iconTextColor="text-[#388E3C]" iconBgColor="bg-[#C8E6C9]" />
                        <MetricsCard title="Total de Vendas" value={totalSales.toString()} icon={<CartIcon className="h-8 w-8"/>} iconTextColor="text-[#4CAF50]" iconBgColor="bg-[#E8F5E9]" />
                        <MetricsCard title="Média por Venda" value={`${averageSale.toFixed(2)} MZN`} icon={<ChartBarIcon className="h-8 w-8"/>} iconTextColor="text-[#8BC34A]" iconBgColor="bg-[#F1F8E9]" />
                        <MetricsCard title="Última Venda Registada" value={lastSale ? `${lastSale.amount.toFixed(2)} MZN` : 'N/A'} icon={<CalendarIcon className="h-8 w-8"/>} iconTextColor="text-[#689F38]" iconBgColor="bg-[#DCEDC8]" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <div className="lg:col-span-1 space-y-6">
                            <SalesForm onAddSale={onAddSale} />
                        </div>
                        <div className="lg:col-span-2">
                            <SalesHistory sales={sales} />
                        </div>
                    </div>
                    
                    <div className="mt-6">
                        <AISuggestions sales={sales} />
                    </div>
                </>
            )}
            {activeView === 'deliveries' && <DeliveriesView deliveries={deliveries} onAddDelivery={onAddDelivery} onUpdateDeliveryStatus={onUpdateDeliveryStatus} /> }
            {activeView === 'deliveryHistory' && <DeliveryHistoryView deliveries={deliveries} />}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;