interface FoodCardProps {
  itemName: string;
  price: number;
}

function FoodCard({ itemName, price }: FoodCardProps) {
  return (
    <div>
      <h3>{itemName}</h3>
      <p>Price: ₹{price}</p>
    </div>
  );
}

export default FoodCard;