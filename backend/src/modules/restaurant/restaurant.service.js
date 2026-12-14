import { RestaurantModel } from "../../DB/schema/restaurant.schema.js";
import TableModel from "../../DB/schema/table.schema.js";
import dayjs, { DATE_FORMAT, ZONE } from "../../utils/timeSlots/dayjs.js";
import { toClosingHour, toHour, toLabel } from "../../utils/timeSlots/hours.js";
import { getTodayCairo } from "../../utils/timeSlots/restaurant.timeSlot.js";


const escapeRegex = (value) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const generateSlug = (name) =>
    name
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9\s-]/g, "")
        .replace(/\s+/g, "-")
        .replace(/-+/g, "-");

const getUniqueSlug = async (name, excludedId = null) => {
    const baseSlug = generateSlug(name);
    let slug = baseSlug;
    let counter = 1;

    while (await RestaurantModel.findOne({
        slug,
        ...(excludedId && { _id: { $ne: excludedId } })
    })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
    }

    return slug;
};

// GET ALL RESTAURANTS
export const restaurants = async (req, res, next) => {
    try {
        const {
            name,
            description,
            location,
            vibe,
            rating,
            pageNumber = 1,
            sort = "newest"
        } = req.query;

        const page = Math.max(1, parseInt(pageNumber, 10) || 1);
        const limit = 6;

        const filter = {
            isDeleted: false
        };

        if (name) {
            filter.name = {
                $regex: escapeRegex(name),
                $options: "i"
            };
        }

        if (description) {
            filter.description = {
                $regex: escapeRegex(description),
                $options: "i"
            };
        }

        if (location) {
            filter.location = {
                $regex: escapeRegex(location),
                $options: "i"
            };
        }

        if (vibe) {
            filter.vibe = vibe;
        }

        if (rating !== undefined) {
            const minimumRating = Number(rating);

            if (!Number.isFinite(minimumRating) ||
                minimumRating < 0 ||
                minimumRating > 5) {
                return res.status(400).json({
                    message: "Invalid rating"
                });
            }

            filter.rating = {
                $gte: minimumRating
            };
        }

        const sortOptions = {
            newest: { createdAt: -1 },
            oldest: { createdAt: 1 },
            rating: { rating: -1 },
            "rating-low": { rating: 1 }
        };

        const sortBy = sortOptions[sort] || sortOptions.newest;

        const [restaurants, totalRestaurants] = await Promise.all([
            RestaurantModel.find(filter)
                .sort(sortBy)
                .limit(limit)
                .skip((page - 1) * limit),

            RestaurantModel.countDocuments(filter)
        ]);

        return res.status(200).json({
            message: "Restaurants retrieved successfully",
            restaurants,
            pagination: {
                currentPage: page,
                totalPages: Math.ceil(totalRestaurants / limit),
                totalRestaurants,
                hasNextPage: page * limit < totalRestaurants,
                hasPreviousPage: page > 1
            }
        });

    } catch (error) {
        return next(error);
    }
};

export const featuredRestaurants = async (req, res, next) => {
    try {
        const featured = await RestaurantModel.find({
            featured: true,
            isDeleted: false
        }).limit(6);

        return res.status(200).json({
            message: "Featured restaurants retrieved successfully",
            restaurants: featured
        });

    } catch (error) {
        return next(error);
    }
};

export const restaurant = async (req, res, next) => {
    try {
        const { slug } = req.params;

        const restaurant = await RestaurantModel.findOne({
            slug,
            isDeleted: false
        });

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        return res.status(200).json({
            message: "Restaurant retrieved successfully",
            restaurant
        });

    } catch (error) {
        return next(error);
    }
};

export const addRestaurant = async (req, res, next) => {
    try {
        const { name, description, location, vibe, openingTime, closingTime } = req.body;

        if (
            typeof name !== "string" ||
            !name.trim()
        ) {
            return res.status(400).json({
                message: "Restaurant name is required"
            });
        }

        const cleanName = name.trim();

        const restaurantExists = await RestaurantModel.findOne({
            name: {
                $regex: `^${escapeRegex(cleanName)}$`,
                $options: "i"
            }
        });

        if (restaurantExists) {
            return res.status(409).json({
                message: "Restaurant already exists"
            });
        }

        const slug = await getUniqueSlug(cleanName);

        const restaurant = await RestaurantModel.create({
            name: cleanName,
            description,
            location,
            vibe,
            slug,
            openingTime,
            closingTime
        });

        return res.status(201).json({
            message: "Restaurant added successfully",
            restaurant
        });

    } catch (error) {
        return next(error);
    }
};

export const updateRestaurant = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;
        const { name, description, location, vibe, openingTime, closingTime } = req.body;

        const restaurant = await RestaurantModel.findOne({
            _id: restaurantId,
            isDeleted: false
        });

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found"
            });
        }

        const updateData = {};

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Restaurant name cannot be empty"
                });
            }

            const cleanName = name.trim();

            const existingRestaurant = await RestaurantModel.findOne({
                name: {
                    $regex: `^${escapeRegex(cleanName)}$`,
                    $options: "i"
                },
                _id: { $ne: restaurantId }
            });

            if (existingRestaurant) {
                return res.status(409).json({
                    message: "Restaurant name already exists"
                });
            }

            updateData.name = cleanName;
            updateData.slug = await getUniqueSlug(cleanName, restaurantId);
        }

        if (description !== undefined) {
            updateData.description = description;
        }

        if (location !== undefined) {
            updateData.location = location;
        }

        if (vibe !== undefined) {
            updateData.vibe = vibe;
        }

        if (openingTime !== undefined) {
            updateData.openingTime = openingTime;
        }

        if (closingTime !== undefined) {
            updateData.closingTime = closingTime;
        }

        const updatedRestaurant = await RestaurantModel.findByIdAndUpdate(
            restaurantId,
            { $set: updateData },
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            message: "Restaurant updated successfully",
            restaurant: updatedRestaurant
        });

    } catch (error) {
        return next(error);
    }
};

export const softDeleteRestaurant = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;

        const restaurant = await RestaurantModel.findOneAndUpdate(
            {
                _id: restaurantId,
                isDeleted: false
            },
            {
                $set: {
                    isDeleted: true,
                    deletedAt: new Date()
                }
            },
            { new: true }
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Restaurant not found or already deleted"
            });
        }

        return res.status(200).json({
            message: "Restaurant deleted successfully",
            restaurant
        });

    } catch (error) {
        return next(error);
    }
};

export const restoreRestaurant = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;

        const restaurant = await RestaurantModel.findOneAndUpdate(
            {
                _id: restaurantId,
                isDeleted: true
            },
            {
                $set: {
                    isDeleted: false,
                    deletedAt: null
                }
            },
            { new: true }
        );

        if (!restaurant) {
            return res.status(404).json({
                message: "Deleted restaurant not found"
            });
        }

        return res.status(200).json({
            message: "Restaurant restored successfully",
            restaurant
        });

    } catch (error) {
        return next(error);
    }
};

export const deletedRestaurants = async (req, res, next) => {
    try {
        const restaurants = await RestaurantModel.find({
            isDeleted: true
        });

        return res.status(200).json({
            message: "Deleted restaurants retrieved successfully",
            restaurants
        });

    } catch (error) {
        return next(error);
    }
};

export const hardDeleteRestaurant = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;

        const restaurant = await RestaurantModel.findOneAndDelete({
            _id: restaurantId,
            isDeleted: true
        });

        if (!restaurant) {
            return res.status(404).json({
                message: "Deleted restaurant not found"
            });
        }

        return res.status(200).json({
            message: "Restaurant permanently deleted"
        });

    } catch (error) {
        return next(error);
    }
};

export const getTimeSlots = async (req, res, next) => {
    try {
        const { slug } = req.params;

        const restaurant = await RestaurantModel.findOne({ slug, isDeleted: false });
        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const today = getTodayCairo();
        const date = req.query.date || today;

        if (dayjs(date, DATE_FORMAT).isBefore(dayjs(today, DATE_FORMAT), "day")) {
            return res.status(400).json({ message: "Date cannot be in the past" });
        }

        const open = toHour(restaurant.openingTime);
        const close = toClosingHour(restaurant.closingTime);

        let hours = [];
        for (let h = open; h < close; h++) {
            hours.push(h);
        }

        if (date === today) {
            const currentHour = dayjs().tz(ZONE).hour();
            hours = hours.filter((h) => h > currentHour);
        }

        const slots = hours.map((h) => ({
            startTime: toLabel(h),
            endTime: toLabel(h + 1),
        }));

        if (slots.length === 0) {
            return res.status(200).json({
                date,
                slots,
                message: date === today
                    ? "No more time slots available today, please choose another date"
                    : "No time slots available for this date"
            });
        }

        return res.status(200).json({ date, slots });

    } catch (error) {
        return next(error);
    }
};

export const addTable = async (req, res, next) => {
    try {

        const { restaurantId } = req.params;
        const { tableNumber, capacity, shape, position, rotation } = req.body;

        const restaurant = await RestaurantModel.findById(restaurantId)

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        if (restaurant.isDeleted) {
            return res.status(400).json({ message: "Restaurant is Deleted" });
        }

        const tables = await TableModel.create({
            restaurantId,
            tableNumber,
            capacity,
            shape,
            position,
            rotation
        })

        return res.status(200).json({
            message: "Table has created Successfully",
            tables
        })

    } catch (error) {
        return next(error);
    }
}

export const updateTable = async (req, res, next) => {
    try {

        const { tableId } = req.params;
        const { tableNumber, capacity, shape, position, rotation } = req.body;

        const table = await TableModel.findById(tableId)

        if (!table) {
            return res.status(404).json({ message: "Table not found" });
        }

        if (table.isDeleted) {
            return res.status(400).json({ message: "Table is Deleted" });
        }

        const updatedTable = await TableModel.findOneAndUpdate(
            { _id: tableId },
            { $set: { tableNumber, capacity, shape, position, rotation } },
            { new: true }

        )

        return res.status(200).json({
            message: "Table has Updated Successfully",
            updatedTable
        })

    } catch (error) {
        return next(error);
    }
}