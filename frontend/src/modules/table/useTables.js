import { useCallback, useEffect, useState } from 'react';
import { addTable, deleteTable, getTables, updateTable } from './table.api';
import { errorMessage } from '../../api/client';

export function useTables(restaurantId) {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const refreshTables = useCallback(async () => {
        if (!restaurantId) return;
        setLoading(true);
        setError(null);
        try {
            setTables(await getTables(restaurantId));
        } catch (err) {
            setError(errorMessage(err));
        } finally {
            setLoading(false);
        }
    }, [restaurantId]);

    useEffect(() => {
        refreshTables();
    }, [refreshTables]);

    const createTable = async (table) => {
        setError(null);
        try {
            const created = await addTable(restaurantId, table);
            setTables((current) => [...current, created]);
            return created;
        } catch (err) {
            setError(errorMessage(err));
            throw err;
        }
    };

    const saveTable = async (table) => {
        setError(null);
        try {
            const updated = await updateTable(table._id, table);
            setTables((current) => current.map((item) => item._id === updated._id ? updated : item));
            return updated;
        } catch (err) {
            setError(errorMessage(err));
            throw err;
        }
    };

    const removeTable = async (tableId) => {
        setError(null);
        try {
            await deleteTable(tableId);
            setTables((current) => current.filter((item) => item._id !== tableId));
        } catch (err) {
            setError(errorMessage(err));
            throw err;
        }
    };

    return { tables, setTables, loading, error, createTable, saveTable, removeTable };
}
