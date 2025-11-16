import React, { useState } from 'react';
import type { Sale } from '../types';

interface SalesFormProps {
    onAddSale: (sale: Omit<Sale, 'id' | 'date'>) => void;
}

const SalesForm: React.FC<SalesFormProps> = ({ onAddSale }) => {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const saleAmount = parseFloat(amount);
        if (isNaN(saleAmount) || saleAmount <= 0) {
            setError('Por favor, insira um valor de venda válido.');
            return;
        }

        onAddSale({ amount: saleAmount, description });
        setAmount('');
        setDescription('');
        setError('');
    };

    return (
        <div className="bg-white p-6 rounded-xl shadow-md">
            <h3 className="text-xl font-bold text-[#333333] mb-4">Adicionar Nova Venda</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="amount" className="text-sm font-bold text-gray-600 block">Valor da Venda (MZN)</label>
                    <input
                        id="amount"
                        type="number"
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        placeholder="Ex: 1500.50"
                        className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
                        required
                    />
                </div>
                <div>
                    <label htmlFor="description" className="text-sm font-bold text-gray-600 block">Descrição (opcional)</label>
                    <input
                        id="description"
                        type="text"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Ex: Venda de 2 camisas"
                        className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]"
                    />
                </div>
                {error && <p className="text-sm text-red-500">{error}</p>}
                <button type="submit" className="w-full py-3 px-4 bg-[#4CAF50] hover:bg-[#388E3C] rounded-lg text-white font-bold transition-colors">
                    Registar Venda
                </button>
            </form>
        </div>
    );
};

export default SalesForm;