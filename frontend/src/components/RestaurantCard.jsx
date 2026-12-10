export const RestaurantCard = ({ restaurant }) => {

    const { id, image, name, location, vibe, rating } = restaurant

    return (
        <div key={id} className="restaurant-card">
            <div className="restaurant-header">
                <img src={image} alt={name} />
            </div>

            <div className="restaurant-card-details">
                <p className="restaurant-card-name">{name}</p>
                <p className="restaurant-card-location">{location}</p>
                <p className="restaurant-card-vibe">{vibe}</p>
                <p className="restaurant-card-rating">★ {rating}</p>
            </div>

            <div className="restaurant-card-button">
                <button type="button">Reserve</button>
            </div>
        </div>
    )
}