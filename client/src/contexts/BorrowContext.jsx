import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';
import { AuthContext } from './AuthContext';

export const BorrowContext = createContext();

export const BorrowProvider = ({ children }) => {
    const [requests, setRequests] = useState({ asBorrower: [], asOwner: [] });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const { user } = useContext(AuthContext);

    const fetchMyRequests = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const { data } = await api.get('/borrow/my-requests');
            setRequests(data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch borrow requests');
        } finally {
            setLoading(false);
        }
    };

    const createBorrowRequest = async (requestData) => {
        try {
            const { data } = await api.post('/borrow', requestData);
            setRequests(prev => ({
                ...prev,
                asBorrower: [data, ...prev.asBorrower]
            }));
            return { success: true, data };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Failed to create request'
            };
        }
    };

    const updateRequestStatus = async (id, status) => {
        try {
            const { data } = await api.put(`/borrow/${id}/status`, { status });
            setRequests(prev => ({
                ...prev,
                asOwner: prev.asOwner.map(req => req._id === id ? data : req)
            }));
            return { success: true, data };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Failed to update status'
            };
        }
    };

    useEffect(() => {
        if (user) {
            fetchMyRequests();
        } else {
            setRequests({ asBorrower: [], asOwner: [] });
        }
    }, [user]);

    return (
        <BorrowContext.Provider value={{
            requests,
            loading,
            error,
            fetchMyRequests,
            createBorrowRequest,
            updateRequestStatus
        }}>
            {children}
        </BorrowContext.Provider>
    );
};
