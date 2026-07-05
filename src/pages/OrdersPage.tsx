import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "react-router-dom";
import { advanceOrder, fetchOrders } from "@/api/orders";
import type { OrderStatus } from "@/types";

const STATUS_LABELS: Record<OrderStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparing: "Preparing",
  ready: "Ready for pickup",
  driver_assigned: "Driver assigned",
  picked_up: "Picked up",
  delivering: "On the way",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const STATUS_STEPS: OrderStatus[] = [
  "confirmed",
  "preparing",
  "ready",
  "driver_assigned",
  "picked_up",
  "delivering",
  "delivered",
];

export function OrdersPage() {
  const [params] = useSearchParams();
  const highlight = params.get("highlight");
  const queryClient = useQueryClient();

  const { data: orders = [], isLoading } = useQuery({
    queryKey: ["orders"],
    queryFn: fetchOrders,
    refetchInterval: 10000,
  });

  const advanceMutation = useMutation({
    mutationFn: advanceOrder,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["orders"] }),
  });

  if (isLoading) return <p>Loading orders…</p>;

  return (
    <div className="orders-page">
      <h1>Orders & Delivery Tracking</h1>
      <p className="subtitle">
        Track Hungry Panda deliveries and driver assignments in real time.
      </p>

      {orders.length === 0 ? (
        <p className="empty">No orders yet. Add items to your cart and checkout.</p>
      ) : (
        <div className="orders-list">
          {orders.map((order) => (
            <article
              key={order.id}
              className={`order-card ${order.id === highlight ? "highlighted" : ""}`}
            >
              <header>
                <div>
                  <h3>{order.id}</h3>
                  <p>{order.storeName}</p>
                </div>
                <span className={`status status-${order.status}`}>
                  {STATUS_LABELS[order.status]}
                </span>
              </header>

              <ul className="order-items">
                {order.items.map((item) => (
                  <li key={item.productId}>
                    {item.quantity}× {item.name} — ${(item.unitPrice * item.quantity).toFixed(2)}
                  </li>
                ))}
              </ul>

              <p className="order-total">Total: ${order.total.toFixed(2)}</p>
              <p className="order-meta">
                {order.deliveryProvider === "hungry-panda" ? "🐼 Hungry Panda" : "Pickup"} ·{" "}
                {order.deliveryAddress}
              </p>

              {order.deliveryProvider === "hungry-panda" && (
                <div className="driver-panel">
                  <h4>🛵 Delivery Driver</h4>
                  {order.driverName ? (
                    <>
                      <p>
                        <strong>{order.driverName}</strong> · {order.driverVehicle}
                      </p>
                      <p>📞 {order.driverPhone}</p>
                      {order.estimatedDelivery && (
                        <p>
                          ETA:{" "}
                          {new Date(order.estimatedDelivery).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      )}
                      {order.trackingUrl && (
                        <a href={order.trackingUrl} target="_blank" rel="noreferrer">
                          Track on Hungry Panda →
                        </a>
                      )}
                    </>
                  ) : (
                    <p>Assigning driver…</p>
                  )}
                </div>
              )}

              {order.hungryPandaOrderId && (
                <p className="hp-order-id">Hungry Panda: {order.hungryPandaOrderId}</p>
              )}

              <div className="status-tracker">
                {STATUS_STEPS.map((step) => (
                  <span
                    key={step}
                    className={`step ${
                      STATUS_STEPS.indexOf(step) <= STATUS_STEPS.indexOf(order.status as OrderStatus)
                        ? "done"
                        : ""
                    }`}
                  >
                    {STATUS_LABELS[step]}
                  </span>
                ))}
              </div>

              {order.status !== "delivered" && order.status !== "cancelled" && (
                <button
                  onClick={() => advanceMutation.mutate(order.id)}
                  disabled={advanceMutation.isPending}
                  className="btn-simulate"
                >
                  Simulate next step
                </button>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}