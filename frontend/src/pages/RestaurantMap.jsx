import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { NavBar } from '../components/NavBar';
import { useAuth } from '../context/AuthContext';
import { TableControls } from '../modules/table/TableControls';
import { TableMap } from '../modules/table/TableMap';
import { useTables } from '../modules/table/useTables';
import './RestaurantMap.css';

export const RestaurantMap = () => {
    const { restaurantId } = useParams();
    const { user } = useAuth();
    const canManage = ['admin', 'restaurant'].includes(user?.role);
    const { tables, setTables, loading, error, createTable, saveTable, removeTable } = useTables(restaurantId);
    const [selectedTableId, setSelectedTableId] = useState(null);

    const selectedTable = useMemo(
        () => tables.find((table) => table._id === selectedTableId),
        [tables, selectedTableId]
    );

    const changePosition = (axis, value) => {
        setTables((current) => current.map((table) => table._id === selectedTableId
            ? { ...table, position: { ...table.position, [axis]: Number(value) } }
            : table));
    };

    const rotateSelected = () => {
        setTables((current) => current.map((table) => table._id === selectedTableId
            ? { ...table, rotation: table.rotation === 0 ? 90 : 0 }
            : table));
    };

    return (
        <>
            <NavBar />
            <main className="restaurant-map-page">
                {loading ? <p>Loading tables…</p> : error ? <p role="alert">{error}</p> : (
                    <>
                        {tables.length === 0 && <p className="empty-tables-message">No tables have been added to this restaurant yet.</p>}
                        <div className="restaurant-map-wrapper">
                            <TableMap
                                tables={tables}
                                selectedTableId={selectedTableId}
                                canManage={canManage}
                                onSelect={setSelectedTableId}
                            />
                            <TableControls
                                selectedTable={selectedTable}
                                canManage={canManage}
                                onPositionChange={changePosition}
                                onRotationChange={rotateSelected}
                                onSave={saveTable}
                                onAdd={createTable}
                                onDelete={async (tableId) => {
                                    await removeTable(tableId);
                                    setSelectedTableId(null);
                                }}
                            />
                        </div>
                    </>
                )}
            </main>
        </>
    );
};
