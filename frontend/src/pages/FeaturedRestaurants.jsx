import { RestaurantCard } from "../components/RestaurantCard";
import "./FeaturedRestaurants.css";

export const FeaturedRestaurants = ({ sectionRef }) => {
  const featuredRestaurants = [
    {
      id: 1,
      name: "L'Aurelia",
      location: "Zamalek",
      vibe: "Candlelit Jazz",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 2,
      name: "Saffron & Ember",
      location: "New Cairo",
      vibe: "Open-Fire Dining",
      rating: 4.7,
      image: "https://images.unsplash.com/photo-1559339352-11d035aa65de?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 3,
      name: "Velvet Terrace",
      location: "Sheikh Zayed",
      vibe: "Rooftop Lounge",
      rating: 4.8,
      image: "https://images.unsplash.com/photo-1544148103-0773bf10d330?auto=format&fit=crop&w=800&q=80",
    },
    {
      id: 4,
      name: "Noir Omakase",
      location: "Maadi",
      vibe: "Chef's Counter",
      rating: 4.9,
      image: "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=800&q=80",
    },
  ];

  return (
    <div className="featured-restaurants-page" ref={sectionRef}>
      <p className="featured-restaurants-title">Featured Restaurants</p>

      <div className="featured-restaurants-container">
        {featuredRestaurants.map((restaurant) => (
          <RestaurantCard restaurant={restaurant} />
        ))}
      </div>

      <p className="featured-restaurants-footer">Discover Cairo’s most sought-after dining rooms, handpicked for unforgettable ambiance and top guest ratings.</p>
    </div >
  );
};