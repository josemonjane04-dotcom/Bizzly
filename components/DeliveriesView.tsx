import React, { useState, useMemo } from 'react';
import type { Delivery } from '../types';

interface DeliveriesViewProps {
  deliveries: Delivery[];
  onAddDelivery: (delivery: Omit<Delivery, 'id' | 'deliveryDateTime' | 'status'> & { deliveryDateTime: string }) => void;
  onUpdateDeliveryStatus: (deliveryId: string, status: 'completed' | 'cancelled') => void;
}

const isToday = (someDate: Date) => {
    const today = new Date();
    return someDate.getDate() === today.getDate() &&
           someDate.getMonth() === today.getMonth() &&
           someDate.getFullYear() === today.getFullYear();
};

// Fix: Moved DeliveryCard component outside of DeliveriesView to prevent re-definition on every render and fix prop-type errors.
// FIX: Changed component definition to resolve prop-type errors with `key`.
interface DeliveryCardProps {
    delivery: Delivery;
    onUpdateStatus: (id: string, status: 'completed' | 'cancelled') => void;
}
const DeliveryCard: React.FC<DeliveryCardProps> = ({ delivery, onUpdateStatus }) => (
    <li className="p-4 bg-gray-50 rounded-lg border border-gray-200 space-y-2">
        <div className="grid grid-cols-2 gap-x-4 gap-y-2">
            <div className="col-span-2 flex justify-between items-start">
                <div>
                    <p className="font-bold text-lg text-[#388E3C]">{delivery.productName}</p>
                    <p className="text-sm text-gray-600 font-semibold">{delivery.clientName} ({delivery.clientContact})</p>
                </div>
                <button 
                    onClick={() => onUpdateStatus(delivery.id, 'cancelled')}
                    className="flex-shrink-0 ml-2 py-1 px-2 bg-red-100 hover:bg-red-200 text-red-700 font-bold text-xs rounded-md transition-colors"
                >
                    Cancelar
                </button>
            </div>
            <div>
                <p className="text-xs text-gray-500">Localização</p>
                <p className="font-medium text-gray-800">{delivery.deliveryLocation}</p>
            </div>
            <div>
                <p className="text-xs text-gray-500">Preço</p>
                <p className="font-medium text-gray-800">{delivery.productPrice.toFixed(2)} MZN</p>
            </div>
            <div className="col-span-2">
                <p className="text-xs text-gray-500">Data e Hora</p>
                <p className="font-medium text-gray-800">{delivery.deliveryDateTime.toLocaleString('pt-MZ', { dateStyle: 'short', timeStyle: 'short' })}</p>
            </div>
        </div>
        <div className="pt-2 border-t mt-2">
             <button 
                onClick={() => onUpdateStatus(delivery.id, 'completed')}
                className="w-full py-2 px-3 bg-green-500 hover:bg-green-600 text-white font-bold text-sm rounded-lg transition-colors"
            >
                Finalizar Entrega
            </button>
        </div>
    </li>
);

const DeliveriesView: React.FC<DeliveriesViewProps> = ({ deliveries, onAddDelivery, onUpdateDeliveryStatus }) => {
    const [clientName, setClientName] = useState('');
    const [clientContact, setClientContact] = useState('');
    const [productName, setProductName] = useState('');
    const [productPrice, setProductPrice] = useState('');
    const [deliveryLocation, setDeliveryLocation] = useState('');
    const [deliveryDateTime, setDeliveryDateTime] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const price = parseFloat(productPrice);
        if (isNaN(price) || price <= 0) {
            setError('Por favor, insira um preço de produto válido.');
            return;
        }
        if (!deliveryDateTime) {
            setError('Por favor, selecione a data e hora da entrega.');
            return;
        }

        onAddDelivery({
            clientName,
            clientContact,
            productName,
            productPrice: price,
            deliveryLocation,
            deliveryDateTime,
        });

        // Reset form
        setClientName('');
        setClientContact('');
        setProductName('');
        setProductPrice('');
        setDeliveryLocation('');
        setDeliveryDateTime('');
        setError('');
    };

    const { todaysDeliveries, upcomingDeliveries } = useMemo(() => {
        const scheduled = deliveries.filter(d => d.status === 'scheduled');
        const sorted = [...scheduled].sort((a, b) => a.deliveryDateTime.getTime() - b.deliveryDateTime.getTime());
        const todays = sorted.filter(d => isToday(d.deliveryDateTime));
        const upcoming = sorted.filter(d => !isToday(d.deliveryDateTime) && d.deliveryDateTime.getTime() > new Date().getTime());
        return { todaysDeliveries: todays, upcomingDeliveries: upcoming };
    }, [deliveries]);
    

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1">
                <div className="bg-white p-6 rounded-xl shadow-md sticky top-24">
                    <h3 className="text-xl font-bold text-[#333333] mb-4">Agendar Nova Entrega</h3>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <input type="text" value={clientName} onChange={e => setClientName(e.target.value)} placeholder="Nome do cliente" required className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]" />
                        <input type="text" value={clientContact} onChange={e => setClientContact(e.target.value)} placeholder="Contacto do cliente" required className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]" />
                        <input type="text" value={productName} onChange={e => setProductName(e.target.value)} placeholder="Nome do produto" required className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]" />
                        <input type="number" value={productPrice} onChange={e => setProductPrice(e.target.value)} placeholder="Preço do produto (MZN)" required className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]" />
                        <input type="text" value={deliveryLocation} onChange={e => setDeliveryLocation(e.target.value)} placeholder="Localização de entrega" required className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]" />
                        <input type="datetime-local" value={deliveryDateTime} onChange={e => setDeliveryDateTime(e.target.value)} required className="w-full mt-1 p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#4CAF50]" />
                        
                        {error && <p className="text-sm text-red-500">{error}</p>}
                        <button type="submit" className="w-full py-3 px-4 bg-[#4CAF50] hover:bg-[#388E3C] rounded-lg text-white font-bold transition-colors">
                            Agendar Entrega
                        </button>
                    </form>
                </div>
            </div>
            <div className="lg:col-span-2 space-y-6">
                 <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="text-xl font-bold text-[#333333] mb-4">Entregas de Hoje</h3>
                    <div className="max-h-96 overflow-y-auto pr-2">
                        {todaysDeliveries.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">Nenhuma entrega agendada para hoje.</p>
                        ) : (
                            <ul className="space-y-3">
                                {todaysDeliveries.map(d => <DeliveryCard key={d.id} delivery={d} onUpdateStatus={onUpdateDeliveryStatus} />)}
                            </ul>
                        )}
                    </div>
                </div>
                <div className="bg-white p-6 rounded-xl shadow-md">
                    <h3 className="text-xl font-bold text-[#333333] mb-4">Próximas Entregas</h3>
                    <div className="max-h-96 overflow-y-auto pr-2">
                        {upcomingDeliveries.length === 0 ? (
                            <p className="text-gray-500 text-center py-4">Nenhuma entrega futura agendada.</p>
                        ) : (
                             <ul className="space-y-3">
                                {upcomingDeliveries.map(d => <DeliveryCard key={d.id} delivery={d} onUpdateStatus={onUpdateDeliveryStatus} />)}
                            </ul>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeliveriesView;