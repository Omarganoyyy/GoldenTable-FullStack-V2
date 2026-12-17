export function TableMap({ tables, selectedTableId, canManage, onSelect }) {
    const MAP_DESIGN_WIDTH = 1200;
    const MAP_DESIGN_HEIGHT = 675;

    return (
        <div className="restaurant-map-container" onClick={(event) => {
            if (event.target === event.currentTarget) onSelect(null);
        }}>
            <img src="/Maps/map_1.png" alt="Restaurant Floor Plan" className="map-image" />
            {tables.map((table) => {
                const leftPercent = ((table.position?.x ?? 0) / MAP_DESIGN_WIDTH) * 100;
                const topPercent = ((table.position?.y ?? 0) / MAP_DESIGN_HEIGHT) * 100;
                return (
                    <button
                        type="button"
                        key={table._id}
                        onClick={() => onSelect(table._id)}
                        aria-label={`Table ${table.tableNumber}, seats ${table.capacity}`}
                        className={`table-container ${selectedTableId === table._id ? 'is-selected' : ''} ${canManage ? '' : 'table-view-only'}`}
                        style={{
                            left: `${leftPercent}%`,
                            top: `${topPercent}%`,
                            transform: `translate(-50%, -50%) rotate(${table.rotation ?? 0}deg)`
                        }}
                    >
                        <img src={`/Tables/${table.shape}/${table.shape}_${table.capacity}.png`} alt="" className="table-img" />
                        <span className="table-label" style={{ transform: `translate(-50%, -50%) rotate(-${table.rotation ?? 0}deg)` }}>
                            {table.tableNumber}
                        </span>
                    </button>
                );
            })}
        </div>
    );
}
