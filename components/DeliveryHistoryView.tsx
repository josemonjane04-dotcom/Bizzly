import React, { useMemo } from 'react';
import type { Delivery } from '../types';

interface DeliveryHistoryViewProps {
  deliveries: Delivery[];
}

// FIX: Changed component definition to resolve prop-type errors with `key`.
interface HistoryCardProps {
    delivery: Delivery;
}

const HistoryCard: React.FC<HistoryCardProps> = ({ delivery }) => (
    <li className="p-4 bg-white rounded-lg border border-gray-200 grid grid-cols-2 gap-x-4 gap-y-2 relative">
        <div className="col-span-2">
            <p className="font-bold text-lg text-gray-800">{delivery.productName}</p>
            <p className="text-sm text-gray-600 font-semibold">{delivery.clientName} ({delivery.clientContact})</p>
        </div>
        <div>
            <p className="text-xs text-gray-500">Localização</p>
            <p className="font-medium text-gray-700">{delivery.deliveryLocation}</p>
        </div>
         <div>
            <p className="text-xs text-gray-500">Preço</p>
            <p className="font-medium text-gray-700">{delivery.productPrice.toFixed(2)} MZN</p>
        </div>
        <div className="col-span-2">
            <p className="text-xs text-gray-500">Data e Hora</p>
            <p className="font-medium text-gray-700">{delivery.deliveryDateTime.toLocaleString('pt-MZ', { dateStyle: 'short', timeStyle: 'short' })}</p>
        </div>
        <div className="absolute top-3 right-3">
            <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${
                delivery.status === 'completed' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
                {delivery.status === 'completed' ? 'Finalizada' : 'Cancelada'}
            </span>
        </div>
    </li>
);


const DeliveryHistoryView: React.FC<DeliveryHistoryViewProps> = ({ deliveries }) => {
    
    const { completedDeliveries, cancelledDeliveries } = useMemo(() => {
        const history = deliveries.filter(d => d.status === 'completed' || d.status === 'cancelled');
        const sorted = [...history].sort((a, b) => b.deliveryDateTime.getTime() - a.deliveryDateTime.getTime());
        return {
            completedDeliveries: sorted.filter(d => d.status === 'completed'),
            cancelledDeliveries: sorted.filter(d => d.status === 'cancelled')
        };
    }, [deliveries]);

    return (
        <div className="space-y-6">
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-xl font-bold text-[#333333] mb-4">Entregas Finalizadas</h3>
                <div className="max-h-[600px] overflow-y-auto pr-2">
                    {completedDeliveries.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Nenhuma entrega foi finalizada ainda.</p>
                    ) : (
                        <ul className="space-y-3">
                            {completedDeliveries.map(d => <HistoryCard key={d.id} delivery={d} />)}
                        </ul>
                    )}
                </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-md">
                <h3 className="text-xl font-bold text-[#333333] mb-4">Entregas Canceladas</h3>
                 <div className="max-h-96 overflow-y-auto pr-2">
                     {cancelledDeliveries.length === 0 ? (
                        <p className="text-gray-500 text-center py-4">Nenhuma entrega foi cancelada.</p>
                    ) : (
                        <ul className="space-y-3">
                            {cancelledDeliveries.map(d => <HistoryCard key={d.id} delivery={d} />)}
                        </ul>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DeliveryHistoryView;