
interface FoodCardProps {
  itemName: string;
  price: number;
  description?: string;
  foodType?: 'VEG' | 'NON_VEG';
  preparationTime?: number;
  available?: boolean;
  onAddToCart?: () => void;
}

function FoodCard({
  itemName,
  price,
  description,
  foodType = 'VEG',
  preparationTime,
  available = true,
  onAddToCart,
}: FoodCardProps) {
  return (
    <div className="menu-card">
      <div>
        <div className="card-top">
          <h4 className="item-name">{itemName}</h4>
          <span>
            {foodType === 'VEG' ? '🟢' : '🔴'}
          </span>
        </div>

        {description && (
          <p className="item-desc">{description}</p>
        )}
      </div>

      <div>
        <div className="card-footer">
          <span className="item-price">₹{price}</span>

          {preparationTime !== undefined && (
            <span className="prep-time">
              {preparationTime} min
            </span>
          )}
        </div>

        {onAddToCart && (
          <button
            type="button"
            className="add-btn"
            disabled={!available}
            onClick={onAddToCart}
          >
            {available ? 'Add to Cart' : 'Out of Stock'}
          </button>
        )}
      </div>
    </div>
  );
}

export default FoodCard;
