import { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

export const ResourceContext = createContext();

export const ResourceProvider = ({ children }) => {
    const [resources, setResources] = useState([]);
    const [myResources, setMyResources] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch all resources with optional filters
    const fetchResources = async (filters = {}) => {
        setLoading(true);
        try {
            const queryParams = new URLSearchParams(filters).toString();
            const { data } = await api.get(`/resources?${queryParams}`);
            setResources(data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch resources');
        } finally {
            setLoading(false);
        }
    };

    // Fetch only the authenticated user's resources
    const fetchMyResources = async () => {
        setLoading(true);
        try {
            const { data } = await api.get('/resources/my-resources');
            setMyResources(data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.message || 'Failed to fetch your resources');
        } finally {
            setLoading(false);
        }
    };

    // Create a new resource
    const createResource = async (resourceData) => {
        try {
            const { data } = await api.post('/resources', resourceData);
            setResources(prev => [data, ...prev]);
            setMyResources(prev => [data, ...prev]);
            return { success: true, data };
        } catch (err) {
            return {
                success: false,
                message: err.response?.data?.message || 'Failed to create resource'
            };
        }
    };

    // Initial fetch
    useEffect(() => {
        fetchResources();
    }, []);

    return (
        <ResourceContext.Provider value={{
            resources,
            myResources,
            loading,
            error,
            fetchResources,
            fetchMyResources,
            createResource
        }}>
            {children}
        </ResourceContext.Provider>
    );
};
