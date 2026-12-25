import React, { useState, useEffect } from "react";
import { useUserAuthModal } from "../../../context/UserAuthModalContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUser,
  faBell,
  faEyeSlash,
  faEye,
} from "@fortawesome/free-solid-svg-icons";
import { requestPasswordReset, resetPassword } from "../../../api/authApi";
import { Quantum } from "ldrs/react";
import "ldrs/react/Quantum.css";
import "../../../styles/customer/component-styles/modals/ModalForgotPassword.css";

const ModalForgotPassword = () => {
  const [step, setStep] = useState("forgot");
  const [contact, setContact] = useState("");
  const [contactError, setContactError] = useState("");
  const [sixDigitCode, setSixDigitCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [inputType, setInputType] = useState("password");
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { openLoginModal } = useUserAuthModal();

  const handleSixDigitCodeChange = (e) => {
    setSixDigitCode(e.target.value.replace(/\D/g, ""));
    setErrorMsg("");
  };

  useEffect(() => {
    if (confirmPassword.length > 0 && newPassword !== confirmPassword) {
      setPasswordError("Passwords do not match.");
    } else {
      setPasswordError("");
    }
  }, [newPassword, confirmPassword]);

  const handleSendCode = async (e) => {
    e.preventDefault();
    setContactError("");
    setErrorMsg("");
    setSuccessMsg("");
    setSixDigitCode("");
    setPasswordError("");
    setNewPassword("");
    setConfirmPassword("");

    try {
      await requestPasswordReset(contact.trim());
      setStep("reset");
    } catch (error) {
      setContactError(
        error.response?.data?.message || "Server error. Please try again later."
      );
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (passwordError) return;

    setIsLoading(true);

    try {
      const res = await resetPassword(contact.trim(), sixDigitCode, newPassword);
      setSuccessMsg(res.message || "Password reset successfully!");
      setTimeout(() => openLoginModal(), 2000);
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Failed to reset password.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="modal-forgotpass-window">
      <div className="modal-content">
        <div className={`send-verification-code ${step === "forgot" ? "active" : "leave"}`}>
          <div className="modal-head login">
            <h2>Forgot Your Password?</h2>
          </div>
          <form onSubmit={handleSendCode}>
            <div className="input-wrapper">
              <input
                type="text"
                placeholder="Enter your Email or Phone Number"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                required
              />
              <FontAwesomeIcon icon={faUser} />
            </div>
            {contactError && <p className="error-messages">{contactError}</p>}
            <p>Enter your contact info and we’ll send a reset code.</p>
            <div className="btn-wrapper">
              <button type="submit">Send Code</button>
              <button type="button" onClick={openLoginModal}>
                Cancel
              </button>
            </div>
          </form>
        </div>

        <div className={`reset-password ${step === "reset" ? "active" : "leave"}`}>
          <div className="modal-head login">
            <h2>Enter the following</h2>
          </div>
          <form onSubmit={handleResetPassword}>
            <p>If the account exists, we've sent a code to its email. Please enter it.</p>

            <div className="input-wrapper">
              <input
                type="text"
                placeholder="Enter the 6-digit code"
                value={sixDigitCode}
                onChange={handleSixDigitCodeChange}
                maxLength={6}
                required
              />
              <FontAwesomeIcon icon={faBell} />
            </div>

            {sixDigitCode.length === 6 && (
              <>
                <div className="input-wrapper">
                  <input
                    type={inputType}
                    placeholder="Enter New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <FontAwesomeIcon
                    icon={inputType === "password" ? faEyeSlash : faEye}
                    onClick={() =>
                      setInputType((prev) =>
                        prev === "password" ? "text" : "password"
                      )
                    }
                    style={{ cursor: "pointer" }}
                  />
                </div>

                <div className="input-wrapper last">
                  <input
                    type={inputType}
                    placeholder="Confirm New Password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    required
                  />
                  <FontAwesomeIcon
                    icon={inputType === "password" ? faEyeSlash : faEye}
                    onClick={() =>
                      setInputType((prev) =>
                        prev === "password" ? "text" : "password"
                      )
                    }
                    style={{ cursor: "pointer" }}
                  />
                </div>
              </>
            )}

            {passwordError && <p className="error-messages">{passwordError}</p>}
            {errorMsg && <p className="error-messages">{errorMsg}</p>}
            {successMsg && <p className="success-messages">{successMsg}</p>}

            <div className="btn-wrapper">
              <button
                type="submit"
                disabled={
                  isLoading ||
                  sixDigitCode.length !== 6 ||
                  passwordError !== "" ||
                  !newPassword ||
                  newPassword !== confirmPassword
                }
              >
                {isLoading ? (
                  <Quantum size="20" speed="1.75" color="white" />
                ) : (
                  "Reset Password"
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSixDigitCode("");
                  setNewPassword("");
                  setConfirmPassword("");
                  setErrorMsg("");
                  setSuccessMsg("");
                  setPasswordError("");
                  setStep("forgot");
                }}
              >
                Send Again
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ModalForgotPassword;
