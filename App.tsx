

import React, { useState, useEffect } from 'react';
import type { User, Sale, Delivery } from './types';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';

const App: React.FC = () => {
    // Lazy initialization from localStorage to read only once on startup
    const [users, setUsers] = useState<User[]>(() => {
        try {
            const savedUsers = localStorage.getItem('bizzly_users');
            return savedUsers ? JSON.parse(savedUsers) : [];
        } catch (error) {
            console.error("Failed to parse users from localStorage", error);
            return [];
        }
    });

    const [sales, setSales] = useState<Sale[]>([]);
    const [deliveries, setDeliveries] = useState<Delivery[]>([]);
    const [authError, setAuthError] = useState<string | null>(null);

    const [currentUser, setCurrentUser] = useState<User | null>(() => {
        try {
            const savedUserId = localStorage.getItem('bizzly_currentUserId');
            const savedUsers = localStorage.getItem('bizzly_users');
            if (savedUserId && savedUsers) {
                const allUsers: User[] = JSON.parse(savedUsers);
                return allUsers.find(u => u.id === savedUserId) || null;
            }
            return null;
        } catch (error) {
            console.error("Failed to parse current user from localStorage", error);
            return null;
        }
    });

    // Effect to persist users list and the current user's session ID
    useEffect(() => {
        try {
            localStorage.setItem('bizzly_users', JSON.stringify(users));
            if (currentUser) {
                localStorage.setItem('bizzly_currentUserId', currentUser.id);
            } else {
                localStorage.removeItem('bizzly_currentUserId');
            }
        } catch (error) {
            console.error("Failed to save session to localStorage", error);
        }
    }, [users, currentUser]);

    // Effect to load data (sales and deliveries) when the current user changes (login/logout)
    useEffect(() => {
        if (currentUser) {
            try {
                // Load Sales
                const allSalesString = localStorage.getItem('bizzly_sales');
                const allSales = allSalesString ? JSON.parse(allSalesString) : {};
                const userSales = (allSales[currentUser.id] || []).map((sale: Sale) => ({
                    ...sale,
                    date: new Date(sale.date), // Convert string from JSON back to Date object
                }));
                setSales(userSales);

                // Load Deliveries
                const allDeliveriesString = localStorage.getItem('bizzly_deliveries');
                const allDeliveries = allDeliveriesString ? JSON.parse(allDeliveriesString) : {};
                const userDeliveries = (allDeliveries[currentUser.id] || []).map((delivery: Delivery) => ({
                    ...delivery,
                    deliveryDateTime: new Date(delivery.deliveryDateTime),
                }));
                setDeliveries(userDeliveries);

            } catch (error) {
                console.error("Failed to load data from localStorage", error);
                setSales([]);
                setDeliveries([]);
            }
        } else {
            setSales([]); // Clear sales on logout
            setDeliveries([]); // Clear deliveries on logout
        }
    }, [currentUser]);

    // Effect to save sales whenever they are updated
    useEffect(() => {
        if (currentUser) {
            try {
                const allSalesString = localStorage.getItem('bizzly_sales');
                const allSales = allSalesString ? JSON.parse(allSalesString) : {};
                allSales[currentUser.id] = sales;
                localStorage.setItem('bizzly_sales', JSON.stringify(allSales));
            } catch (error) {
                console.error("Failed to save sales to localStorage", error);
            }
        }
    }, [sales, currentUser]);

    // Effect to save deliveries whenever they are updated
    useEffect(() => {
        if (currentUser) {
            try {
                const allDeliveriesString = localStorage.getItem('bizzly_deliveries');
                const allDeliveries = allDeliveriesString ? JSON.parse(allDeliveriesString) : {};
                allDeliveries[currentUser.id] = deliveries;
                localStorage.setItem('bizzly_deliveries', JSON.stringify(allDeliveries));
            } catch (error) {
                console.error("Failed to save deliveries to localStorage", error);
            }
        }
    }, [deliveries, currentUser]);

    const handleSignup = (name: string, email: string, password: string) => {
        setAuthError(null);
        if (users.find(u => u.email.toLowerCase() === email.toLowerCase())) {
            setAuthError('Já existe uma conta com este email.');
            return;
        }

        const newUser: User = {
            id: new Date().toISOString(),
            name,
            email,
            passwordHash: password, // In a real app, this should be securely hashed.
        };

        setUsers(prev => [...prev, newUser]);
        setCurrentUser(newUser);
    };

    const handleLogin = (email: string, password: string) => {
        setAuthError(null);
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user && user.passwordHash === password) {
            setCurrentUser(user);
        } else {
            setAuthError('Email ou palavra-passe inválidos.');
        }
    };

    const handleLogout = () => {
        setCurrentUser(null);
    };

    const handleAddSale = (newSaleData: Omit<Sale, 'id' | 'date'>) => {
        const newSale: Sale = {
            ...newSaleData,
            id: `${new Date().toISOString()}-${Math.random()}`,
            date: new Date(),
        };
        setSales(prev => [...prev, newSale]);
    };

    const handleAddDelivery = (newDeliveryData: Omit<Delivery, 'id' | 'deliveryDateTime' | 'status'> & { deliveryDateTime: string }) => {
        const newDelivery: Delivery = {
            clientName: newDeliveryData.clientName,
            clientContact: newDeliveryData.clientContact,
            productName: newDeliveryData.productName,
            productPrice: newDeliveryData.productPrice,
            deliveryLocation: newDeliveryData.deliveryLocation,
            id: `${new Date().toISOString()}-${Math.random()}`,
            deliveryDateTime: new Date(newDeliveryData.deliveryDateTime),
            status: 'scheduled',
        };
        setDeliveries(prev => [...prev, newDelivery]);
    };

    const handleUpdateDeliveryStatus = (deliveryId: string, status: 'completed' | 'cancelled') => {
        setDeliveries(prev => 
            prev.map(d => 
                d.id === deliveryId ? { ...d, status } : d
            )
        );
    };


    if (!currentUser) {
        return <Auth onLogin={handleLogin} onSignup={handleSignup} error={authError} />;
    }

    return <Dashboard 
        user={currentUser} 
        sales={sales} 
        deliveries={deliveries}
        onAddSale={handleAddSale} 
        onAddDelivery={handleAddDelivery}
        onUpdateDeliveryStatus={handleUpdateDeliveryStatus}
        onLogout={handleLogout} 
    />;
};

export default App;