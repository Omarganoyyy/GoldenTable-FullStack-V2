import { useState } from 'react';

const EMPTY_TABLE = { tableNumber: '', capacity: 2, shape: 'circle', position: { x: 100, y: 100 }, rotation: 0 };

export function TableControls({ selectedTable, canManage, onPositionChange, onRotationChange, onSave, onAdd, onDelete }) {
    const [adding, setAdding] = useState(false);
    const [newTable, setNewTable] = useState(EMPTY_TABLE);
    const [saving, setSaving] = useState(false);

    const save = async () => {
        if (!selectedTable) return;
        setSaving(true);
        try { await onSave(selectedTable); } catch { /* The request error is shown by the page. */ } finally { setSaving(false); }
    };

    const remove = async () => {
        if (!selectedTable || !window.confirm(`Delete table ${selectedTable.tableNumber}?`)) return;
        setSaving(true);
        try { await onDelete(selectedTable._id); } catch { /* The request error is shown by the page. */ } finally { setSaving(false); }
    };

    const add = async (event) => {
        event.preventDefault();
        setSaving(true);
        try {
            await onAdd(newTable);
            setNewTable(EMPTY_TABLE);
            setAdding(false);
        } catch { /* Keep the form open so the user can correct the request. */ } finally { setSaving(false); }
    };

    if (!canManage) {
        return (
            <aside className="table-controls table-view-controls">
                <h3>{selectedTable ? `Table ${selectedTable.tableNumber}` : 'Floor plan'}</h3>
                <p>{selectedTable ? `Seats ${selectedTable.capacity}` : 'Select a table to view its details.'}</p>
            </aside>
        );
    }

    return (
        <aside className="table-controls">
            {selectedTable ? <>
                <h3>Editing {selectedTable.tableNumber}</h3>
                <label htmlFor="table-x">X Position: {selectedTable.position?.x ?? 0}px</label>
                <input id="table-x" type="range" min={45} max={1155} value={selectedTable.position?.x ?? 0} onChange={(event) => onPositionChange('x', event.target.value)} />
                <label htmlFor="table-y">Y Position: {selectedTable.position?.y ?? 0}px</label>
                <input id="table-y" type="range" min={45} max={630} value={selectedTable.position?.y ?? 0} onChange={(event) => onPositionChange('y', event.target.value)} />
                <label className="toggle-label">
                    <input type="checkbox" checked={(selectedTable.rotation ?? 0) === 90} onChange={onRotationChange} />
                    <span>Rotate</span>
                </label>
                <button type="button" className="close-controls-btn save-table-btn" disabled={saving} onClick={save}>{saving ? 'Saving…' : 'Save changes'}</button>
            </> : <div className="no-table-selected">Select a table to edit, or add a table.</div>}

            {adding ? (
                <form className="add-table-form" onSubmit={add}>
                    <h3>Add a table</h3>
                    <label htmlFor="new-table-number">Table number</label>
                    <input id="new-table-number" required minLength={2} maxLength={10} value={newTable.tableNumber} onChange={(event) => setNewTable({ ...newTable, tableNumber: event.target.value })} />
                    <label htmlFor="new-table-capacity">Seats</label>
                    <select id="new-table-capacity" value={newTable.capacity} onChange={(event) => setNewTable({ ...newTable, capacity: Number(event.target.value) })}>
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((capacity) => <option key={capacity} value={capacity}>{capacity}</option>)}
                    </select>
                    <label htmlFor="new-table-shape">Shape</label>
                    <select id="new-table-shape" value={newTable.shape} onChange={(event) => setNewTable({ ...newTable, shape: event.target.value })}>
                        {['circle', 'square', 'rectangle'].map((shape) => <option key={shape} value={shape}>{shape}</option>)}
                    </select>
                    <button type="submit" className="close-controls-btn" disabled={saving}>{saving ? 'Adding…' : 'Create table'}</button>
                    <button type="button" className="close-controls-btn" onClick={() => setAdding(false)}>Cancel</button>
                </form>
            ) : <button type="button" className="close-controls-btn add-table-btn" onClick={() => setAdding(true)}>Add table</button>}
            {selectedTable && <button type="button" className="close-controls-btn delete-table-btn" disabled={saving} onClick={remove}>Delete table</button>}
        </aside>
    );
}
