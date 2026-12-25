import { useState } from "react";
import { differenceInYears } from "date-fns";
import "../../styles/customer/Profile.css";
import EditModal from "../../components/admin/EditModal";
import OrderHistory from "../../components/profile/OrderHistory";
import ProfileCharts from "../../components/profile/ProfileCharts";
import ProfileSidebar from "../../components/profile/ProfileSidebar";
import { useProfile } from "../../components/profile/useProfile";
import {
  editCustomerProfileInfo,
  getACustomerInfo,
} from "../../api/admin/customersPage";
import { getCustomerOrders } from "../../api/ordersApi";
import { useAuth } from "../../context/AuthContext";
import { useCart } from "../../context/CartContext";
import { parseDateOnly, quantityBy } from "../../utils/profile";

function CustomerProfile() {
  const { id } = useAuth();
  const { addToCart } = useCart();
  const [showEdit, setShowEdit] = useState(false);
  const { info, orders, status, refetchInfo } = useProfile(
    id,
    getACustomerInfo,
    getCustomerOrders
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

  const fullName = [info.first_name, info.last_name].filter(Boolean).join(" ");
  const birthDate = parseDateOnly(info.birth_date);

  const handleBuyAgain = async (item) => {
    const result = await addToCart({ asin: item.asin });
    alert(result.success ? result.message : result.error);
  };

  return (
    <div className="profile-container">
      <EditModal
        type="customer"
        title="Profile"
        show={showEdit}
        onClose={() => setShowEdit(false)}
        info={info}
        refetch={refetchInfo}
        onSubmitProfileInfo={editCustomerProfileInfo}
      />
      <ProfileSidebar
        info={info}
        name={fullName || info.username}
        onEdit={() => setShowEdit(true)}
      >
        <h3 title="Username">@{info.username}</h3>
        {birthDate && (
          <p className="dob" title="Birthdate">
            {info.birth_date} ({differenceInYears(new Date(), birthDate)})
          </p>
        )}
      </ProfileSidebar>

      <main className="main">
        <ProfileCharts
          orders={orders}
          breakdown={quantityBy(
            orders,
            (item) => item.categories[0] || "Uncategorized"
          )}
          breakdownTitle="Items By Category"
          moneyTitle="Total Expenditure"
          averageLabel="Average Per Order"
        />
        <OrderHistory
          title="Your Orders History"
          orders={orders}
          onBuyAgain={handleBuyAgain}
        />
      </main>
    </div>
  );
}

export default CustomerProfile;
