import { RestaurantModel } from "../../DB/schema/restaurant.schema.js";
import { buildSlots, todayCairo, to24h } from "../../utils/timeSlots/restaurant.timeSlot.js";

const escapeRegex = (value) =>
    String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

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

            if (!Number.isFinite(minimumRating) || minimumRating < 0 || minimumRating > 5) {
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

export const updateFeatured = async (req, res, next) => {
    try {
        const { restaurantId } = req.params;

        const restaurant = await RestaurantModel.findById(restaurantId);

        if (!restaurant) {
            return res.status(404).json({ message: "Restaurant not found" });
        }

        const updatedRestaurant = await RestaurantModel.findByIdAndUpdate(
            restaurantId,
            { featured: !restaurant.featured },
            { new: true }
        );

        return res.status(200).json({
            message: "Featured status updated",
            restaurant: updatedRestaurant,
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

        if (typeof name !== "string" || !name.trim()) {
            return res.status(400).json({
                message: "Restaurant name is required"
            });
        }

        const open24 = to24h(openingTime);
        const close24 = to24h(closingTime);

        if (!open24 || !close24) {
            return res.status(400).json({
                message: "openingTime and closingTime must be HH:mm or hh:mm AM/PM"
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
            openingTime: open24,
            closingTime: close24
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
            const open24 = to24h(openingTime);
            if (!open24) {
                return res.status(400).json({
                    message: "openingTime must be HH:mm or hh:mm AM/PM"
                });
            }
            updateData.openingTime = open24;
        }

        if (closingTime !== undefined) {
            const close24 = to24h(closingTime);
            if (!close24) {
                return res.status(400).json({
                    message: "closingTime must be HH:mm or hh:mm AM/PM"
                });
            }
            updateData.closingTime = close24;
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

        const today = todayCairo();
        const date = req.query.date || today;

        if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return res.status(400).json({ message: "Date must be YYYY-MM-DD" });
        }

        if (date < today) {
            return res.status(400).json({ message: "Date cannot be in the past" });
        }

        const openingTime = to24h(restaurant.openingTime);
        const closingTime = to24h(restaurant.closingTime);

        if (!openingTime || !closingTime) {
            return res.status(500).json({ message: "Restaurant opening hours are invalid" });
        }

        const slots = buildSlots({ openingTime, closingTime, date });

        if (slots.length === 0) {
            return res.status(200).json({
                date: date,
                slots: [],
                message: date === today
                    ? "No more time slots available today, please choose another date"
                    : "No time slots available for this date"
            });
        }

        return res.status(200).json({ date: date, slots: slots });
    } catch (error) {
        return next(error);
    }
};
