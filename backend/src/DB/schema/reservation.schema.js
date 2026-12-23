import mongoose from 'mongoose';

import {
    buildCells,
    endTimeOf,
    toDateKey
} from '../../utils/timeSlots/restaurant.timeSlot.js';

const TIME_PATTERN = /^([01]\d|2[0-3]):([0-5]\d)$/;

const CELL_PATTERN = /^\d{4}-\d{2}-\d{2}T([01]\d|2[0-3]):[0-5]\d$/;

const reservationSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            required: true
        },

        restaurantId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Restaurant',
            required: true
        },

        tableId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Table',
            required: true
        },

        date: {
            type: Date,
            required: true
        },

        startTime: {
            type: String,
            required: true,
            match: TIME_PATTERN
        },

        endTime: {
            type: String,
            required: true,
            match: TIME_PATTERN
        },

        cells: {
            type: [String],
            required: true,
            validate: {
                validator: (cells) =>
                    Array.isArray(cells) &&
                    cells.length === 3 &&
                    cells.every((cell) => CELL_PATTERN.test(cell)),

                message: 'Reservation must contain exactly three valid time cells.'
            }
        },

        partySize: {
            type: Number,
            required: true,
            min: 1
        },

        status: {
            type: String,
            enum: ['confirmed', 'cancelled', 'completed', 'no-show'],
            default: 'confirmed'
        },

        notes: {
            type: String,
            maxlength: 500
        },

        cancelledAt: {
            type: Date,
            default: null
        },

        cancelledBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
            default: null
        }
    },
    {
        timestamps: true
    }
);


// ==========================================
// PRE-VALIDATION
// ==========================================

reservationSchema.pre('validate', function () {
    if (!this.startTime || !this.date) return;

    this.endTime = endTimeOf(this.startTime);

    this.cells = buildCells(
        this.startTime,
        toDateKey(this.date)
    );
});


// ==========================================
// INDEXES
// ==========================================

// Prevent two confirmed reservations from occupying
// the same table and the same 30-minute cell.
reservationSchema.index(
    { tableId: 1, cells: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: 'confirmed'
        }
    }
);


// Find reservations belonging to a restaurant and date
reservationSchema.index({
    restaurantId: 1,
    date: 1
});


// Find customer reservations
reservationSchema.index({
    userId: 1,
    date: -1
});


export const ReservationModel = mongoose.model(
    'Reservation',
    reservationSchema
);
