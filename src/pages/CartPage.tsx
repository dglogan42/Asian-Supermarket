import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createOrder } from "@/api/orders";
import { useCartStore } from "@/stores/cartStore";
import type { DeliveryProvider } from "@/types";

export function CartPage() {
  const navigate = useNavigate();
  const { items, storeId, removeItem, updateQuantity, clearCart, total } = useCartStore();
  const [deliveryProvider, setDeliveryProvider] = useState<DeliveryProvider>("hungry-panda");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const orderMutation = useMutation({
    mutationFn: createOrder,
    onSuccess: (order) => {
      clearCart();
      navigate(`/orders?highlight=${order.id}`);
    },
  });

  if (items.length === 0) {
    return (
      <div className="cart-page empty-cart">
        <h1>Cart</h1>
        <p>Your cart is empty.</p>
        <Link to="/products" className="btn-primary">
          Browse products
        </Link>
      </div>
    );
  }

  const subtotal = total();
  const deliveryFee = deliveryProvider === "pickup" ? 0 : 5.99;

  return (
    <div className="cart-page">
      <h1>Cart</h1>
      <ul className="cart-items">
        {items.map(({ product, quantity }) => (
          <li key={product.id} className="cart-item">
            <div>
              <strong>{product.name}</strong>
              <p className="native-name">{product.nameNative}</p>
              <p>${product.price.toFixed(2)} / {product.unit}</p>
            </div>
            <div className="cart-item-controls">
              <button onClick={() => updateQuantity(product.id, quantity - 1)} disabled={quantity <= 1}>
                −
              </button>
              <span>{quantity}</span>
              <button onClick={() => updateQuantity(product.id, quantity + 1)}>+</button>
              <button className="btn-remove" onClick={() => removeItem(product.id)}>
                Remove
              </button>
            </div>
            <span className="line-total">${(product.price * quantity).toFixed(2)}</span>
          </li>
        ))}
      </ul>

      <div className="checkout-panel">
        <h2>Checkout</h2>

        <fieldset className="delivery-options">
          <legend>Delivery method</legend>
          <label>
            <input
              type="radio"
              name="delivery"
              value="hungry-panda"
              checked={deliveryProvider === "hungry-panda"}
              onChange={() => setDeliveryProvider("hungry-panda")}
            />
            🐼 Hungry Panda Delivery ($5.99)
          </label>
          <label>
            <input
              type="radio"
              name="delivery"
              value="pickup"
              checked={deliveryProvider === "pickup"}
              onChange={() => setDeliveryProvider("pickup")}
            />
            Store pickup (free)
          </label>
        </fieldset>

        {deliveryProvider === "hungry-panda" && (
          <input
            placeholder="Delivery address"
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            required
          />
        )}

        <input
          placeholder="Your name"
          value={customerName}
          onChange={(e) => setCustomerName(e.target.value)}
          required
        />
        <input
          placeholder="Phone number"
          value={customerPhone}
          onChange={(e) => setCustomerPhone(e.target.value)}
          required
        />

        <div className="totals">
          <p>Subtotal: ${subtotal.toFixed(2)}</p>
          <p>Delivery: ${deliveryFee.toFixed(2)}</p>
          <p className="total">Total: ${(subtotal + deliveryFee).toFixed(2)}</p>
        </div>

        <button
          className="btn-primary btn-order"
          disabled={
            orderMutation.isPending ||
            !customerName ||
            !customerPhone ||
            (deliveryProvider === "hungry-panda" && !deliveryAddress)
          }
          onClick={() =>
            orderMutation.mutate({
              storeId: storeId!,
              items: items.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
              deliveryProvider,
              deliveryAddress: deliveryProvider === "pickup" ? "Pickup at store" : deliveryAddress,
              customerName,
              customerPhone,
            })
          }
        >
          {orderMutation.isPending ? "Placing order…" : "Place order"}
        </button>

        {orderMutation.isError && (
          <p className="error">{(orderMutation.error as Error).message}</p>
        )}
      </div>
    </div>
  );
}