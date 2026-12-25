import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { addDays } from "date-fns";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCircleCheck } from "@fortawesome/free-solid-svg-icons";

import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import { getACustomerInfo } from "../../../api/admin/customersPage";
import { getDeliveryOptions, placeOrder } from "../../../api/ordersApi";
import { countryName } from "../../../utils/profile";

import "../../../styles/customer/component-styles/check-out/CheckOutWindow.css";

// Same rate as the backend, which rejects the order if the totals differ
const TAX_RATE = 0.05;

// Online payments need a payment provider before they can be offered
const PAYMENTS = [
  { method: "Cash on Delivery", available: true },
  { method: "ABA KHQR", available: false },
  { method: "Master / Visa Card", available: false },
  { method: "Paypal", available: false },
];

const toCents = (amount) => Math.round(Number(amount) * 100);
const money = (cents) => `$${(cents / 100).toFixed(2)}`;

function CheckOutWindow() {
  const navigate = useNavigate();
  const { id } = useAuth();
  const { cart, isLoading, refreshCart } = useCart();

  const [deliveries, setDeliveries] = useState([]);
  const [deliveryId, setDeliveryId] = useState(null);
  const [payment, setPayment] = useState(PAYMENTS[0].method);
  const [contact, setContact] = useState({ email: "", phone: "", address: "" });
  const [isPlacing, setIsPlacing] = useState(false);

  useEffect(() => {
    getDeliveryOptions()
      .then(setDeliveries)
      .catch((error) =>
        console.error("Failed to load delivery options:", error)
      );
  }, []);

  // Start with the details from the customer's profile
  useEffect(() => {
    if (!id) return;
    getACustomerInfo(id)
      .then((info) =>
        setContact({
          email: info.email || "",
          phone: info.phone || "",
          address: [
            info.address_line1,
            info.address_line2,
            info.city,
            info.state,
            info.zipcode,
            countryName(info.country),
          ]
            .filter(Boolean)
            .join(", "),
        })
      )
      .catch((error) => console.error("Failed to load profile:", error));
  }, [id]);

  const delivery = deliveries.find((d) => d.delivery_id === deliveryId);
  const itemsTotal = cart.reduce(
    (sum, item) => sum + toCents(item.priceCents) * item.quantity,
    0
  );
  const deliveryPrice = delivery ? toCents(delivery.price) : 0;
  const tax = Math.round((itemsTotal + deliveryPrice) * TAX_RATE);
  const total = itemsTotal + deliveryPrice + tax;

  const changeContact = (event) =>
    setContact((prev) => ({ ...prev, [event.target.name]: event.target.value }));

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (cart.length === 0) {
      window.alert("Cart is empty. Please add some products");
      return;
    }
    if (!delivery) {
      window.alert("Please select a delivery option");
      return;
    }

    setIsPlacing(true);
    try {
      const result = await placeOrder({
        ...contact,
        delivery_id: delivery.delivery_id,
        payment_method: payment,
        expected_total: total / 100,
      });
      await refreshCart();
      window.alert(
        `Order placed! You will pay ${money(toCents(result.total))} on delivery.`
      );
      navigate("/profile");
    } catch (error) {
      window.alert(
        error.response?.data?.message ||
          "The order could not be placed. Please try again."
      );
      // Prices or items may have changed
      await refreshCart();
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div id="check-out-form">
      <form onSubmit={handleSubmit}>
        <div id="check-out-form-inner">
          <div id="head">
            <h2>Check Out</h2>
          </div>

          <div id="total-section">
            <h4>Order Summary</h4>
            <div>
              <table>
                <tbody>
                  <tr>
                    <th className="title">Items:</th>
                    <th>{money(itemsTotal)}</th>
                  </tr>
                  <tr>
                    <th className="title">Delivery:</th>
                    <th>{delivery ? money(deliveryPrice) : "Not selected"}</th>
                  </tr>
                  <tr>
                    <th className="title">Tax({TAX_RATE * 100}%):</th>
                    <th>{money(tax)}</th>
                  </tr>
                </tbody>
                <tfoot>
                  <tr id="total-final-price">
                    <th className="title">Total:</th>
                    <th>{money(total)}</th>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div id="delivery-selection">
            <h4>Pick your delivery</h4>
            <div id="delivery-card-checkout-container">
              {deliveries.map((option) => (
                <div
                  key={option.delivery_id}
                  className={`delivery-card-checkout ${
                    option.delivery_id === deliveryId ? "selected-delivery" : ""
                  }`}
                  onClick={() => setDeliveryId(option.delivery_id)}
                >
                  <div className="check-upper">
                    <h4 id="delivery-name">{option.option_name}</h4>
                    {option.delivery_days != null && (
                      <>
                        <p>
                          <strong>
                            Duration: about {option.delivery_days} day(s)
                          </strong>
                        </p>
                        <p>Get item around:</p>
                        <p>
                          {addDays(
                            new Date(),
                            option.delivery_days
                          ).toDateString()}
                        </p>
                      </>
                    )}
                  </div>
                  <div className="price-check">
                    <h4>
                      {Number(option.price) === 0
                        ? "FREE"
                        : money(toCents(option.price))}
                    </h4>
                    <FontAwesomeIcon icon={faCircleCheck} size="lg" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div id="info">
            <div id="info-left">
              <div id="mid">
                <h4>What is your email?</h4>
                <input
                  type="email"
                  name="email"
                  placeholder="someone@example.com"
                  value={contact.email}
                  onChange={changeContact}
                  maxLength={255}
                  required
                />
              </div>

              <div id="mid-2">
                <h4>What is your Phone Number?</h4>
                <input
                  type="tel"
                  name="phone"
                  placeholder="012345678"
                  pattern="0[0-9]{8,9}"
                  title="9 or 10 digits, starting with 0"
                  value={contact.phone}
                  onChange={changeContact}
                  required
                />
                <p>When the item(s) arrived, we will be calling you.</p>
              </div>

              <div>
                <h4>Where should we deliver?</h4>
                <textarea
                  name="address"
                  rows={3}
                  maxLength={500}
                  placeholder="House, street, city, country"
                  value={contact.address}
                  onChange={changeContact}
                  required
                />
              </div>

              <div id="payment-method">
                <h4>Payment Method</h4>
                <div id="payment-card-container">
                  {PAYMENTS.map(({ method, available }) => (
                    <div
                      key={method}
                      className={`payment-card ${
                        payment === method ? "is-toggled" : ""
                      } ${available ? "" : "coming-soon"}`}
                      onClick={() => available && setPayment(method)}
                    >
                      <div></div>
                      <p>
                        {method}
                        {!available && " (coming soon)"}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div id="btn">
            <button
              type="submit"
              disabled={isPlacing || isLoading || cart.length === 0}
            >
              {isPlacing ? "Placing Order..." : "Place Order"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}

export default CheckOutWindow;
