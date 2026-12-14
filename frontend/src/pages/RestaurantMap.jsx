import { useState } from 'react';
import './RestaurantMap.css';
import { NavBar } from '../components/NavBar';

export const RestaurantMap = () => {
    const MAP_DESIGN_WIDTH = 1200;
    const MAP_DESIGN_HEIGHT = 675;

    const initialTables = [
        {
            id: 1,
            tableNumber: "C7",
            capacity: 7,
            shape: "circle",
            position: { x: 400, y: 80 },
            rotation: 0
        },
        {
            id: 2,
            tableNumber: "C4",
            capacity: 4,
            shape: "square",
            position: { x: 550, y: 80 },
            rotation: 90
        }
    ];

    const [tables, setTables] = useState(initialTables);
    const [selectedTableId, setSelectedTableId] = useState(null);

    const selectedTable = tables.find(
        table => table.id === selectedTableId
    );

    const handlePosition = (e) => {
        const { name, value } = e.target;

        setTables(prev =>
            prev.map(table =>
                table.id === selectedTableId
                    ? {
                        ...table,
                        position: {
                            ...table.position,
                            [name]: Number(value)
                        }
                    }
                    : table
            )
        );
    };

    const handleRotation = () => {
        setTables(prev =>
            prev.map(table =>
                table.id === selectedTableId
                    ? {
                        ...table,
                        rotation: table.rotation === 0 ? 90 : 0
                    }
                    : table
            )
        );
    };

    return (
        <>
            <NavBar />

            <div className="restaurant-map-wrapper">

                <div
                    className="restaurant-map-container"
                    onClick={(e) => {
                        if (e.target === e.currentTarget) setSelectedTableId(null);
                    }}
                >
                    <img
                        src="/Maps/map_1.png"
                        alt="Restaurant Floor Plan"
                        className="map-image"
                    />

                    {tables.map(table => {
                        const leftPercent = (table.position.x / MAP_DESIGN_WIDTH) * 100;
                        const topPercent = (table.position.y / MAP_DESIGN_HEIGHT) * 100;

                        return (
                            <div
                                key={table.id}
                                onClick={() => setSelectedTableId(table.id)}
                                className={`table-container ${selectedTableId === table.id ? 'is-selected' : ''
                                    }`}
                                style={{
                                    left: `${leftPercent}%`,
                                    top: `${topPercent}%`,
                                    transform: `translate(-50%, -50%) rotate(${table.rotation}deg)`
                                }}
                            >
                                <img
                                    src={`/Tables/${table.shape}/${table.shape}_${table.capacity}.png`}
                                    alt={`${table.shape} ${table.capacity}`}
                                    className="table-img"
                                />

                                <div
                                    className="table-label"
                                    style={{
                                        transform: `translate(-50%, -50%) rotate(-${table.rotation}deg)`
                                    }}
                                >
                                    {table.tableNumber}
                                </div>
                            </div>
                        );
                    })}
                </div>

                <div className="table-controls">
                    {selectedTable ? (
                        <>
                            <h3>Editing {selectedTable.tableNumber}</h3>

                            <div>
                                <label htmlFor="x">
                                    X Position: {selectedTable.position.x}px
                                </label>
                                <input
                                    type="range"
                                    min={45}
                                    max={1155}
                                    name="x"
                                    id="x"
                                    value={selectedTable.position.x}
                                    onChange={handlePosition}
                                />
                            </div>

                            <div>
                                <label htmlFor="y">
                                    Y Position: {selectedTable.position.y}px
                                </label>
                                <input
                                    type="range"
                                    min={45}
                                    max={630}
                                    name="y"
                                    id="y"
                                    value={selectedTable.position.y}
                                    onChange={handlePosition}
                                />
                            </div>

                            <label className="toggle-label">
                                <input
                                    type="checkbox"
                                    checked={selectedTable.rotation === 90}
                                    onChange={handleRotation}
                                />
                                <span>Rotate</span>
                            </label>

                            <button
                                type="button"
                                className="close-controls-btn"
                                onClick={() => setSelectedTableId(null)}
                            >
                                Done Editing
                            </button>
                        </>
                    ) : (
                        <div className="no-table-selected">
                            <span>Select a table on the floor plan to adjust its position or rotation.</span>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
};