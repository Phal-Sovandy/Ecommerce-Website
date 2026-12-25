import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faEnvelope,
  faLocationDot,
  faGlobe,
  faTreeCity,
  faMapLocationDot,
  faPhone,
  faHouseFlag,
  faUserPen,
  faRightFromBracket,
} from "@fortawesome/free-solid-svg-icons";
import { useAuth } from "../../context/AuthContext";
import { countryName, DEFAULT_AVATAR } from "../../utils/profile";

function ProfileSidebar({ info, name, onEdit, children }) {
  const { logout } = useAuth();

  const rows = [
    ["Email", faEnvelope, info.email],
    ["Phone", faPhone, info.phone],
    ["Address Line 1", faLocationDot, info.address_line1],
    ["Address Line 2", faLocationDot, info.address_line2],
    ["Country", faGlobe, countryName(info.country)],
    ["State", faHouseFlag, info.state],
    ["City", faTreeCity, info.city],
    ["ZIP Code", faMapLocationDot, info.zipcode],
  ].filter(([, , value]) => value);

  return (
    <aside className="sidebar">
      <div className="log-out" title="Log Out" onClick={logout}>
        <FontAwesomeIcon icon={faRightFromBracket} />
      </div>
      <div className="edit-user-info" title="Edit Your Info" onClick={onEdit}>
        <FontAwesomeIcon icon={faUserPen} />
      </div>
      <div className="avatar">
        <img src={info.profile_picture || DEFAULT_AVATAR} alt="Profile" />
      </div>
      <h2 title="Full Name">{name}</h2>
      {children}
      <ul className="info">
        {rows.map(([title, icon, value]) => (
          <li key={title} title={title}>
            <FontAwesomeIcon icon={icon} /> {value}
          </li>
        ))}
      </ul>
    </aside>
  );
}

export default ProfileSidebar;
