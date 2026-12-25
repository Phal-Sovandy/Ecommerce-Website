import { findUserByEmailOrPhone, createCustomerWithDetailsAndLocation } from "../repositories/authRepository.js";
import {
  findUserByContact,
  updateCustomerPassword,
  updateSellerPassword,
  updateAdminPassword,
} from "../repositories/resetPassword.js";

import { issueCode, consumeCode } from "../utils/resetCodes.js";
import { canSendResetCode, sendResetCode } from "../utils/mailer.js";

import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

export async function login(req, res) {
  const { identifier, password } = req.body;

  if (!identifier || !password) {
    return res.status(400).json({ message: "Missing credentials" });
  }

  try {
    const { user, role, error } = await findUserByEmailOrPhone(identifier);

    if (!user) return res.status(404).json({ message: "User not found" });
    if (error) return res.status(403).json({ message: error });

    let hashedPassword;
    if (role === "customer" || role === "seller") {
      hashedPassword = user.details?.password_hash;
    } else if (role === "admin") {
      hashedPassword = user.hashed_password;
    }

    if (!hashedPassword) {
      return res.status(500).json({ message: "Password not found" });
    }

    const isMatch = await bcrypt.compare(password, hashedPassword);

    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    // Determine the correct ID based on user role
    let userId;
    if (role === 'customer') {
      userId = user.customer_id;
    } else if (role === 'seller') {
      userId = user.seller_id;
    } else if (role === 'admin') {
      userId = user.admin_id;
    } else {
      // Fallback to email/phone if role is unknown (shouldn't happen)
      userId = user.email ?? user.phone;
    }

    const token = jwt.sign(
      { 
        id: userId, 
        role 
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.json({ token });
  } catch (err) {
    console.error("Login failed:", err);
    res.status(500).json({ message: "Server error" });
  }
}

// Finds the active account for an email or phone number.
async function findResetAccount(contact) {
  const { customer, seller, admin } = await findUserByContact(contact);

  if (customer?.details.status) {
    return {
      key: `customer:${customer.customer_id}`,
      email: customer.details.email,
      updatePassword: (hash) =>
        updateCustomerPassword(customer.customer_id, hash),
    };
  }
  if (seller?.details.status) {
    return {
      key: `seller:${seller.seller_id}`,
      email: seller.details.email,
      updatePassword: (hash) => updateSellerPassword(seller.seller_id, hash),
    };
  }
  if (admin) {
    return {
      key: `admin:${admin.admin_id}`,
      email: admin.email,
      updatePassword: (hash) => updateAdminPassword(admin.admin_id, hash),
    };
  }
  return null;
}

// Step 1: email a one-time code to the account's address.
export async function forgotPassword(req, res) {
  const { contact } = req.body ?? {};
  if (typeof contact !== "string" || !contact.trim()) {
    return res.status(400).json({ message: "Contact is required." });
  }
  if (!canSendResetCode()) {
    console.error("Password reset is unavailable: SMTP is not configured.");
    return res
      .status(503)
      .json({ message: "Password reset is currently unavailable." });
  }

  try {
    const account = await findResetAccount(contact.trim());
    const code = account && issueCode(account.key);
    if (code) {
      // Not awaited, so response time does not reveal whether the account exists.
      sendResetCode(account.email, code).catch((error) =>
        console.error("Failed to send reset code:", error.message)
      );
    }

    // Same answer whether or not the account exists.
    return res.json({
      message: "If the account exists, a reset code has been sent to its email.",
    });
  } catch (error) {
    console.error("Forgot password error:", error);
    return res.status(500).json({ message: "Server error." });
  }
}

// Step 2: set the new password, only with a valid code.
export async function resetPassword(req, res) {
  const { contact, code, newPassword } = req.body ?? {};

  if (
    [contact, code, newPassword].some((v) => typeof v !== "string" || !v.trim())
  ) {
    return res
      .status(400)
      .json({ message: "Contact, code and new password are required." });
  }

  try {
    const account = await findResetAccount(contact.trim());
    if (!account || !consumeCode(account.key, code.trim())) {
      return res.status(400).json({ message: "Invalid or expired code." });
    }

    await account.updatePassword(await bcrypt.hash(newPassword, 10));
    return res.json({ message: "Password reset successfully." });
  } catch (error) {
    console.error("Reset password error:", error);
    return res.status(500).json({ message: "Server error." });
  }
}

export async function signup(req, res) {
  const {
    firstName,
    lastName,
    username,
    email,
    phone,
    address1,
    address2,
    gender,
    birthDate,
    country,
    state,
    city,
    zipCode,
    password,
  } = req.body;

  if (!email && !phone) {
    return res.status(400).json({ message: "Email or phone is required." });
  }
  if (!password) {
    return res.status(400).json({ message: "Password is required." });
  }
  if (!username) {
    return res.status(400).json({ message: "Username is required." });
  }

  try {
    const existingUser = await findUserByEmailOrPhone(email || phone);
    if (existingUser.user) {
      return res.status(409).json({ message: "User with this contact already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newCustomer = await createCustomerWithDetailsAndLocation({
      firstName,
      lastName,
      username,
      email,
      phone,
      address1,
      address2,
      gender,
      birthDate,
      country,
      state,
      city,
      zipCode,
      passwordHash: hashedPassword,
    });

    return res.status(201).json({ message: "Signup successful", customerId: newCustomer.customer_id });
  } catch (error) {
    console.error("Signup error:", error);
    return res.status(500).json({ message: "Server error" });
  }
}
