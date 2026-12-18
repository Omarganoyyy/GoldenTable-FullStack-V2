import api from '../../api/client';

export const getTables = async (restaurantId) => {
    const { data } = await api.get(`/table/${restaurantId}`);
    return data.tables;
};

export const addTable = async (restaurantId, table) => {
    const { data } = await api.post(`/table/restaurant/${restaurantId}`, table);
    return data.table;
};

export const updateTable = async (tableId, table) => {
    const payload = {
        tableNumber: table.tableNumber,
        capacity: table.capacity,
        shape: table.shape,
        position: table.position,
        rotation: table.rotation
    };
    const { data } = await api.patch(`/table/${tableId}`, payload);
    return data.updatedTable;
};

export const deleteTable = async (tableId) => {
    const { data } = await api.delete(`/table/${tableId}`);
    return data;
};
