import { useState } from "react";
import "../../styles/customer/Profile.css";
import "../../styles/seller/Profile.css";
import EditModal from "../../components/admin/EditModal";
import OrderHistory from "../../components/profile/OrderHistory";
import ProfileCharts from "../../components/profile/ProfileCharts";
import ProfileSidebar from "../../components/profile/ProfileSidebar";
import { useProfile } from "../../components/profile/useProfile";
import {
  editSellerProfileInfo,
  getASellerInfo,
} from "../../api/admin/sellersPage";
import { changeOrderStatus, getSellerOrders } from "../../api/ordersApi";
import { useAuth } from "../../context/AuthContext";
import { DEFAULT_AVATAR, quantityBy } from "../../utils/profile";

function topCustomers(orders, limit = 10) {
  const customers = new Map();
  for (const { customer } of orders) {
    const entry = customers.get(customer.customer_id) || {
      ...customer,
      orderCount: 0,
    };
    entry.orderCount += 1;
    customers.set(customer.customer_id, entry);
  }
  return [...customers.values()]
    .sort((a, b) => b.orderCount - a.orderCount)
    .slice(0, limit);
}

function SellerProfile() {
  const { id } = useAuth();
  const [showEdit, setShowEdit] = useState(false);
  const { info, orders, status, refetchInfo, refetchOrders } = useProfile(
    id,
    getASellerInfo,
    getSellerOrders
  );

  if (status !== "ready") {
    return (
      <p className="profile-message">
        {status === "error"
          ? "Your profile could not be loaded. Please try again later."
          : "Loading your profile..."}
      </p>
    );
  }

  const customers = topCustomers(orders);

  const handleStatusChange = async (order, newStatus) => {
    if (!window.confirm(`Change order ${order.order_id} to ${newStatus}?`)) {
      return;
    }
    try {
      await changeOrderStatus(order.order_id, newStatus);
    } catch (error) {
      alert(error.response?.data?.message || "The order was not updated.");
    }
    refetchOrders().catch((error) =>
      console.error("Failed to reload orders:", error)
    );
  };

  return (
    <div className="profile-container">
      <EditModal
        type="seller"
        title="Profile"
        show={showEdit}
        onClose={() => setShowEdit(false)}
        info={info}
        refetch={refetchInfo}
        onSubmitProfileInfo={editSellerProfileInfo}
      />
      <ProfileSidebar
        info={info}
        name={info.username}
        onEdit={() => setShowEdit(true)}
      >
        {info.contact_person && (
          <h3 title="Contact Person">{info.contact_person}</h3>
        )}
        {info.bio && <p title="Bio">{info.bio}</p>}
      </ProfileSidebar>

      <main className="main">
        <ProfileCharts
          orders={orders}
          breakdown={quantityBy(orders, (item) => item.title)}
          breakdownTitle="Top Ordered Products"
          moneyTitle="Total Income"
          averageLabel="Average Per Order"
        />
        <section className="top-customer">
          <h3>Top Customers</h3>
          <div className="customer-card-container">
            {customers.map((customer) => (
              <div className="top-customer-card" key={customer.customer_id}>
                <div className="profile">
                  <img
                    src={customer.profile_picture || DEFAULT_AVATAR}
                    alt={customer.name}
                  />
                </div>
                <h2>{customer.name}</h2>
                <h3>Total Orders From You: {customer.orderCount}</h3>
              </div>
            ))}
            {customers.length === 0 && (
              <p className="no-data">No customers yet</p>
            )}
          </div>
        </section>
        <OrderHistory
          title="Your Orders History"
          orders={orders}
          onStatusChange={handleStatusChange}
        />
      </main>
    </div>
  );
}

export default SellerProfile;
