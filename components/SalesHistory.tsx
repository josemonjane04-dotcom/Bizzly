import React from 'react';
import type { Sale } from '../types';

interface SalesHistoryProps {
  sales: Sale[];
}

const SalesHistory: React.FC<SalesHistoryProps> = ({ sales }) => {
    const sortedSales = [...sales].sort((a, b) => b.date.getTime() - a.date.getTime());

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-[#333333] mb-4">Histórico das Vendas</h3>
            <div className="max-h-96 overflow-y-auto pr-2">
                {sortedSales.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">Nenhuma venda registada ainda.</p>
                ) : (
                    <ul className="space-y-3">
                        {sortedSales.map((sale) => (
                            <li key={sale.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-200">
                                <div>
                                    <p className="font-semibold text-gray-700">{sale.description || "Venda sem descrição"}</p>
                                    <p className="text-xs text-gray-500">{sale.date.toLocaleString('pt-MZ')}</p>
                                </div>
                                <p className="font-bold text-[#388E3C]">{sale.amount.toFixed(2)} MZN</p>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
};

export default SalesHistory;