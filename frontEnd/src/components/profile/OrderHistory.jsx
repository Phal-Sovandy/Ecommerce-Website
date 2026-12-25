import { useState } from "react";
import { format, parseISO } from "date-fns";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faFilter,
  faSort,
  faArrowsUpDown,
} from "@fortawesome/free-solid-svg-icons";
import ModalInfo from "../common/modals/ModalInfo";
import { formatMoney } from "../../utils/profile";

// The backend accepts the same changes, see orderRules.js
const NEXT_STATUSES = {
  Processing: ["Shipping", "Cancelled"],
  Shipping: ["Delivered", "Cancelled"],
};

// onBuyAgain and onStatusChange are optional; their controls are only shown
// when they are given.
function OrderHistory({ title, orders, onBuyAgain, onStatusChange }) {
  const [status, setStatus] = useState("all");
  const [sortBy, setSortBy] = useState("date");
  const [direction, setDirection] = useState("descending");
  const [openOrder, setOpenOrder] = useState(null);

  const sortValue = (order) =>
    sortBy === "price" ? order.total : parseISO(order.created_at).getTime();

  const visibleOrders = orders
    .filter((order) => status === "all" || order.status === status)
    .sort((a, b) =>
      direction === "ascending"
        ? sortValue(a) - sortValue(b)
        : sortValue(b) - sortValue(a)
    );

  return (
    <>
      <section className="profile-stats">
        <div className="table-title">
          <h3>{title}</h3>
          <div className="table-title-right">
            <div>
              <h4>
                <span>
                  <FontAwesomeIcon icon={faFilter} />
                </span>
                Status
              </h4>
              <select value={status} onChange={(e) => setStatus(e.target.value)}>
                <option value="all">All</option>
                <option value="Processing">Processing</option>
                <option value="Shipping">Shipping</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div>
              <h4>
                <span>
                  <FontAwesomeIcon icon={faSort} />
                </span>
                Sorting
              </h4>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="date">Sort By Order Date</option>
                <option value="price">Sort By Order Price</option>
              </select>
            </div>
            <div>
              <h4>
                <span>
                  <FontAwesomeIcon icon={faArrowsUpDown} />
                </span>
                Sorting Order
              </h4>
              <select
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
              >
                <option value="ascending">Ascending Order</option>
                <option value="descending">Descending Order</option>
              </select>
            </div>
          </div>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Date-Time</th>
                <th>Status</th>
                <th>Total Price</th>
                <th>Delivery Option</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {visibleOrders.map((order) => (
                <tr key={order.order_id}>
                  <td>{order.order_id}</td>
                  <td>{format(parseISO(order.created_at), "dd.MM.yyyy HH:mm")}</td>
                  <td className={`status ${order.status.toLowerCase()}`}>
                    {onStatusChange && NEXT_STATUSES[order.status] ? (
                      <select
                        value={order.status}
                        onChange={(e) => onStatusChange(order, e.target.value)}
                      >
                        {[order.status, ...NEXT_STATUSES[order.status]].map(
                          (option) => (
                            <option key={option} value={option}>
                              {option}
                            </option>
                          )
                        )}
                      </select>
                    ) : (
                      order.status
                    )}
                  </td>
                  <td>{formatMoney(order.total)}</td>
                  <td>{order.delivery_option}</td>
                  <td className="order-details">
                    <button onClick={() => setOpenOrder(order)}>Details</button>
                  </td>
                </tr>
              ))}
              {visibleOrders.length === 0 && (
                <tr>
                  <td colSpan={6} className="no-data">
                    {orders.length === 0
                      ? "No orders yet"
                      : "No orders with this status"}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <ModalInfo
        show={openOrder !== null}
        title="Order Item(s)"
        onClose={() => setOpenOrder(null)}
      >
        <div className="order-items-container">
          {openOrder?.shipping_address && (
            <div className="order-delivery-info">
              <p>
                <strong>Deliver to:</strong> {openOrder.shipping_address}
              </p>
              <p>
                <strong>Contact:</strong> {openOrder.contact_phone},{" "}
                {openOrder.contact_email}
              </p>
              <p>
                <strong>Payment:</strong> {openOrder.payment_method}
              </p>
              <p>
                <strong>Delivery fee:</strong>{" "}
                {formatMoney(openOrder.delivery_price)} <strong>Tax:</strong>{" "}
                {formatMoney(openOrder.tax)}
              </p>
            </div>
          )}
          {openOrder?.items.map((item) => (
            <div className="order-item" key={item.asin}>
              <p>{item.asin}</p>
              <div className="item-image">
                {item.image_url && <img src={item.image_url} alt={item.title} />}
              </div>
              <div className="item-details">
                <h2>{item.title}</h2>
                <p className="product-categories">
                  {item.categories.slice(0, 4).join(" | ")}
                </p>
                <h4>
                  {item.price.toFixed(2)} {item.currency}
                </h4>
              </div>
              <div className="ordered-item-quantity">{item.quantity}</div>
              {onBuyAgain && (
                <button
                  className="item-buy-again"
                  onClick={() => onBuyAgain(item)}
                >
                  Buy Again
                </button>
              )}
            </div>
          ))}
        </div>
      </ModalInfo>
    </>
  );
}

export default OrderHistory;
