import { useEffect, useState } from "react";
import { NavBar } from "../components/NavBar";
import { RestaurantCard } from "../components/RestaurantCard";
import axios from "axios";
import "./RestaurantsPage.css";

export const RestaurantsPage = () => {
    const [restaurants, setRestaurants] = useState([]);
    const [pagination, setPagination] = useState({});
    const [filters, setFilters] = useState({
        vibe: "",
        rating: "",
        sort: "newest",
        pageNumber: 1,
    });

    useEffect(() => {
        async function fetchRestaurants() {
            try {
                const params = {
                    sort: filters.sort,
                    pageNumber: filters.pageNumber,
                };

                if (filters.vibe !== "") {
                    params.vibe = filters.vibe;
                }

                if (filters.rating !== "") {
                    params.rating = filters.rating;
                }

                const response = await axios.get("http://localhost:3000/restaurant", {
                    params,
                });

                setRestaurants(response.data.restaurants || []);
                setPagination(response.data.pagination || {});
            } catch (error) {
                console.log("Failed to fetch restaurants:", error);
            }
        }

        fetchRestaurants();
    }, [filters]);

    function updateFilter(key, value) {
        setFilters((prev) => ({
            ...prev,
            [key]: value,
            pageNumber: 1,
        }));
    }

    return (
        <div className="restaurant-page">
            <NavBar />

            <div className="filter-bar">
                <button onClick={() => updateFilter("vibe", "")}>All</button>
                <button onClick={() => updateFilter("vibe", "romantic")}>Romantic</button>
                <button onClick={() => updateFilter("vibe", "cozy")}>Cozy</button>
                <button onClick={() => updateFilter("vibe", "luxury")}>Luxury</button>
                <button onClick={() => updateFilter("vibe", "lively")}>Lively</button>
                <button onClick={() => updateFilter("vibe", "casual")}>Casual</button>

                <button onClick={() => updateFilter("rating", "")}>Any Rating</button>
                <button onClick={() => updateFilter("rating", 4)}>4★ & Up</button>

                <button onClick={() => updateFilter("sort", "newest")}>Newest</button>
                <button onClick={() => updateFilter("sort", "oldest")}>Oldest</button>
                <button onClick={() => updateFilter("sort", "rating")}>Highest Rated</button>
                <button onClick={() => updateFilter("sort", "rating-low")}>Lowest Rated</button>
            </div>

            <div className="restaurant-card-container">
                {restaurants.length > 0 ? (
                    restaurants.map((restaurant) => (
                        <RestaurantCard
                            key={restaurant._id}
                            restaurant={restaurant}
                        />
                    ))
                ) : (
                    <p>No restaurants found.</p>
                )}
            </div>

            <div className="pagination">
                <button
                    disabled={!pagination.hasPreviousPage}
                    onClick={() =>
                        setFilters((prev) => ({
                            ...prev,
                            pageNumber: prev.pageNumber - 1,
                        }))
                    }
                >
                    Previous
                </button>

                <span>
                    Page {pagination.currentPage || 1} of {pagination.totalPages || 1}
                </span>

                <button
                    disabled={!pagination.hasNextPage}
                    onClick={() =>
                        setFilters((prev) => ({
                            ...prev,
                            pageNumber: prev.pageNumber + 1,
                        }))
                    }
                >
                    Next
                </button>
            </div>
        </div>
    );
};