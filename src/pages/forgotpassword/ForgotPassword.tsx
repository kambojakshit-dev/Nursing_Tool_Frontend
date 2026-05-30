
import "react-toastify/dist/ReactToastify.css";

import { Link, useNavigate } from "react-router-dom";
import loginVideo from '../../assets/img/loginVideo.mp4';
import "./ForgotPassword.scss";
import { Alert, Button, Form } from "react-bootstrap";
import React, { useEffect, useState } from "react";
import { toast } from "sonner";
import { useSendOtp, useUpdatePasswordByEmail, useVerifyOtp } from "../../hooks/User/User";
import type { UpdatePasswordByEmailProps, VerifyOTPProps } from "../../services/UserApi/UsetApi";
import { EyeCloseIcon, EyeOpenIcon } from "../../assets/icons/Icons";


export const ForgotPassword = () => {
  const sendOTP = useSendOtp();
  const navigate = useNavigate()
  const verifyOTP = useVerifyOtp();
  const updatePasswordByEmail = useUpdatePasswordByEmail();
  const [stepCount, setStepCount] = useState(1)
  const [otp, setOtp] = React.useState<string[]>(Array(6).fill(""));
  const [email, setEmail] = useState<string>('')
  const [userType,setUserType] = useState<string>('nurse');
  const [isOTPSending,setIsOTPSending] = useState<boolean>(false);
  const [isVerify,setIsVerify] = useState<boolean>(false);
  const inputRefs = React.useRef<(HTMLInputElement | null)[]>([]);
  const [formData, setFormData] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({
    newPassword: "",
    confirmPassword: "",
  });

  const [isValid, setIsValid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState({
    newPassword: false,
    confirmPassword: false,
  });
  const handleOtpChange = (value: string, index: number) => {
    if (!/^\d?$/.test(value)) return;

    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < otp.length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    index: number
  ) => {
    if (e.key === "Backspace") {
      if (otp[index]) {
        const newOtp = [...otp];
        newOtp[index] = "";
        setOtp(newOtp);
      } else if (index > 0) {
        inputRefs.current[index - 1]?.focus();
      }
    }
  };
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").slice(0, 6);

    if (!/^\d+$/.test(pastedData)) return;

    const newOtp = pastedData.split("");
    setOtp([...newOtp, ...Array(6 - newOtp.length).fill("")]);

    inputRefs.current[Math.min(pastedData.length, 6) - 1]?.focus();
  };

  const verifyOtp = async () => {
    if (otp.some((d) => d === "")) {
      toast.error("Please enter 6 digit otp!")
      return;
    }
    const finalOtp = otp.join("");
    try {
      const requestObject: VerifyOTPProps = {
        email: email,
        otp: String(finalOtp),
        userType:userType
      }
      setIsVerify(true);
      const verified = await verifyOTP.mutateAsync(requestObject);
      setIsVerify(false);
      toast.success("OTP verified successfully!");
      setStepCount(3)
    } catch (error) {
      setIsVerify(false);
      toast.error("Something went wrong! Please try again later")
    }
  };
  const sendOTPFunc = async () => {
    if (!email) {
      toast.error("Please enter email!");
      return;
    }
    try {
      setIsOTPSending(true);
      const sent = await sendOTP.mutateAsync({ email: email, userType: userType });
      setIsOTPSending(false);
      setStepCount(2)
    } catch (error: any) {
      setIsOTPSending(false);
      if (error?.response?.data?.errors?.[0]?.msg) {
        toast.error(error?.response?.data?.errors?.[0]?.msg)
      } else {
        toast.error("Unable to send the otp! Please try again later")
      }
    }
  }
  const passwordRules = {
    minLength: 8,
    requiresUppercase: true,
    requiresLowercase: true,
    requiresNumber: true,
    requiresSpecialChar: true,
  };

  // Validate password strength
  const validatePasswordStrength = (password: string) => {
    const errors = [];

    if (password.length < passwordRules.minLength) {
      errors.push(`At least ${passwordRules.minLength} characters`);
    }

    if (passwordRules.requiresUppercase && !/[A-Z]/.test(password)) {
      errors.push("At least one uppercase letter (A-Z)");
    }

    if (passwordRules.requiresLowercase && !/[a-z]/.test(password)) {
      errors.push("At least one lowercase letter (a-z)");
    }

    if (passwordRules.requiresNumber && !/\d/.test(password)) {
      errors.push("At least one number (0-9)");
    }

    if (passwordRules.requiresSpecialChar && !/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      errors.push("At least one special character (!@#$%^&* etc.)");
    }

    return errors;
  };

  // Handle input changes
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));

    // Clear error for this field
    setErrors(prev => ({
      ...prev,
      [name]: "",
    }));
  };

  // Validate form
  const validateForm = () => {
    const newErrors: any = {};
    let isValid = true;

    // Validate new password
    if (!formData.newPassword.trim()) {
      newErrors.newPassword = "New password is required";
      isValid = false;
    } else {
      const passwordErrors = validatePasswordStrength(formData.newPassword);
      if (passwordErrors.length > 0) {
        newErrors.newPassword = `Password must contain: ${passwordErrors.join(", ")}`;
        isValid = false;
      }
    }

    // Validate confirm password
    if (!formData.confirmPassword.trim()) {
      newErrors.confirmPassword = "Please confirm your password";
      isValid = false;
    } else if (formData.newPassword !== formData.confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match";
      isValid = false;
    }

    setErrors(newErrors);
    setIsValid(isValid);
    return isValid;
  };

  // Validate on form change
  useEffect(() => {
    if (formData.newPassword && formData.confirmPassword) {
      validateForm();
    }
  }, [formData.newPassword, formData.confirmPassword]);

  // Toggle password visibility
  const togglePasswordVisibility = (field: 'newPassword' | 'confirmPassword') => {
    setShowPassword(prev => ({
      ...prev,
      [field]: !prev[field],
    }));
  };

  // Handle form submission
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error("Please fix the errors before submitting");
      return;
    }

    setIsSubmitting(true);

    try {
      // API call to update password
      // await resetPasswordAPI(formData.newPassword);
      const requestObject: UpdatePasswordByEmailProps = {
        email: email,
        newPassword: formData.confirmPassword,
        userType:userType
      }
      await updatePasswordByEmail.mutateAsync(requestObject)
      toast.success("Password updated successfully!");

      // Reset form
      setFormData({
        newPassword: "",
        confirmPassword: "",
      });
      navigate('/')
      // Redirect or show success message
      // history.push('/login');

    } catch (error: any) {
      toast.error(error.message || "Failed to update password");
    } finally {
      setIsSubmitting(false);
    }
  };
  const passwordsMatch = formData.confirmPassword &&
    formData.newPassword === formData.confirmPassword;
  return (
    <>
      {
        stepCount == 1 && (
          <section className="login_sec">
            <div className="login_wrapper">
              <video autoPlay muted loop webkit-playsinline="true" x5-playsinline="true" className="absolute inset-0 w-full h-full object-cover">
                <source src={loginVideo} type="video/mp4" />
              </video>
              <div className="login_card">
                <div className="auth_form_card">
                  <div className="auth_form">
                    <div className="auth_header">
                      <div className="auth_logo">
                        {/* <img src={authLogo} alt="logo" /> */}
                      </div>
                      <div className="auth_tittle">
                        {/* <h2>BluZone</h2> */}
                        <p>Enter your registered email address. We'll send you a verification code to continue.</p>
                      </div>
                    </div>
                    <Form className="form"   >
                      {/* EMAIL */}
                      <Form.Group className="custom_input_filled" controlId="">
                        <Form.Label className="required">Email</Form.Label>
                        <Form.Control
                          type="email"
                          name="email"
                          placeholder="Enter Email"
                          value={email}
                          onChange={(e) => { setEmail(e.target.value) }}
                          required
                        />
                      </Form.Group>

                      <Form.Group className="custom_input_filled mt-3" controlId="userType">
                        <Form.Label className="required">User Type</Form.Label>
                        <div className="radio-group">
                          <div className="radio-option">
                            <Form.Check
                              type="radio"
                              id="nurse-radio"
                              name="userType"
                              label="Nurse"
                              value={userType}
                              checked={userType === 'nurse'}
                              onChange={(e)=>{setUserType('nurse')}}
                            />
                          </div>
                          <div className="radio-option">
                            <Form.Check
                              type="radio"
                              id="admin-radio"
                              name="userType"
                              label="Admin"
                              value={userType}
                              checked={userType === 'admin'}
                              onChange={(e)=>{setUserType('admin')}}

                            />
                          </div>
                        </div>
                      </Form.Group>
                      {/* SUBMIT */}
                      <div className="auth_btn">
                        <Button onClick={() => { sendOTPFunc() }} disabled={isOTPSending} variant="primary" className="">
                          {isOTPSending?"Sending...":"Get OTP"}
                        </Button>
                      </div>

                    </Form>
                  </div>
                  <div className="forget_password mt-2">
                    <Link to='/'>Go back</Link>
                  </div>
                </div>
                {/* <div className="auth_footer">
            <p>Don’t have account? <Link to='/'>Sign Up</Link></p>
          </div> */}
              </div>
            </div>
          </section>
        )
      }
      {
        stepCount == 2 && (
          <section className="login_sec">
            <div className="login_wrapper">
              <video autoPlay muted loop webkit-playsinline="true" x5-playsinline="true" className="absolute inset-0 w-full h-full object-cover">
                <source src={loginVideo} type="video/mp4" />
              </video>
              <div className="login_card">
                <div className="auth_form_card">
                  <div className="auth_form">
                    <div className="auth_header">
                      <div className="auth_logo">
                        {/* <img src={authLogo} alt="logo" /> */}
                      </div>
                      <div className="auth_tittle">
                        {/* <h2>BluZone</h2> */}
                        <p>We’ve sent a one-time password (OTP) to your registered email address. Please enter the OTP below to continue.</p>
                      </div>
                      <div className="mb-3">
                        {email}
                      </div>
                    </div>
                    <Form className="form"   >
                      {/* EMAIL */}
                      <Form.Group className="custom_input_filled">
                        {/* <Form.Label className="required">Enter OTP</Form.Label> */}

                        <div className="otp_container">
                          {otp.map((digit, index) => (
                            <Form.Control
                              key={index}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              className="otp_input"
                              value={digit}
                              ref={(el: any) => (inputRefs.current[index] = el)}
                              onChange={(e: any) => handleOtpChange(e.target.value, index)}
                              onKeyDown={(e: any) => handleKeyDown(e, index)}
                              onPaste={handlePaste}
                            />
                          ))}
                        </div>
                      </Form.Group>


                      {/* SUBMIT */}
                      <div className="auth_btn">
                        <Button onClick={() => { verifyOtp() }} disabled={isVerify} variant="primary" className="">
                          {isVerify?"Verifying...":"Verify OTP"}
                        </Button>
                      </div>

                    </Form>
                  </div>
                  <div className=" mb-3">
                    <span className="forget_passwordd" onClick={() => { setStepCount(1) }}>
                      <a >Go Back</a>
                    </span>
                  </div>
                </div>
                {/* <div className="auth_footer">
            <p>Don’t have account? <Link to='/'>Sign Up</Link></p>
          </div> */}
              </div>
            </div>
          </section>
        )
      }
      {
        stepCount == 3 && (
          <section className="login_sec">
            <div className="login_wrapper">
              <video autoPlay muted loop webkit-playsinline="true" x5-playsinline="true" className="absolute inset-0 w-full h-full object-cover">
                <source src={loginVideo} type="video/mp4" />
              </video>
              <div className="login_card">
                <div className="auth_form_card">
                  <div className="auth_form">
                    <div className="auth_header">
                      <div className="auth_logo">
                        {/* <img src={authLogo} alt="logo" /> */}
                      </div>
                      <div>
                        <span>Set a new password</span>
                      </div>
                      <div className="auth_tittle">
                        {/* <h2>BluZone</h2> */}
                        <p>Your new password must be different from your previous password. Please enter it below to continue.</p>
                      </div>
                    </div>
                    <Form className="form" onSubmit={handleSubmit}>
                      {/* New Password */}
                      <Form.Group className="custom_input_filled mb-4" controlId="newPassword">
                        <Form.Label className="required">New Password</Form.Label>
                        <div className="password-input-wrapper position-relative">
                          <Form.Control
                            type={showPassword.newPassword ? "text" : "password"}
                            name="newPassword"
                            placeholder="Enter new password"
                            value={formData.newPassword}
                            onChange={handleInputChange}
                            isInvalid={!!errors.newPassword}
                            required
                          />
                          {
                            showPassword.newPassword && (
                              <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, newPassword: !p.newPassword })) }}>
                                <EyeCloseIcon />
                              </span>
                            )
                          }
                          {
                            !showPassword.newPassword && (
                              <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, newPassword: !p.newPassword })) }}>

                                <EyeOpenIcon />
                              </span>
                            )
                          }

                        </div>
                        {errors.newPassword && (
                          <Form.Control.Feedback type="invalid">
                            {errors.newPassword}
                          </Form.Control.Feedback>
                        )}

                        {/* Password strength indicator */}
                        {formData.newPassword && (
                          <div className="mt-2">
                            <div className="password-strength">
                              <div className={`strength-bar ${formData.newPassword.length >= 8 ? 'active' : ''}`}></div>
                              <div className={`strength-bar ${/[A-Z]/.test(formData.newPassword) ? 'active' : ''}`}></div>
                              <div className={`strength-bar ${/[a-z]/.test(formData.newPassword) ? 'active' : ''}`}></div>
                              <div className={`strength-bar ${/\d/.test(formData.newPassword) ? 'active' : ''}`}></div>
                              <div className={`strength-bar ${/[!@#$%^&*(),.?":{}|<>]/.test(formData.newPassword) ? 'active' : ''}`}></div>
                            </div>
                            <small className="text-muted">
                              Must include: 8+ characters, uppercase, lowercase, number, special character
                            </small>
                          </div>
                        )}
                      </Form.Group>

                      {/* Confirm Password */}
                      <Form.Group className="custom_input_filled mb-4" controlId="confirmPassword">
                        <Form.Label className="required">Confirm Password</Form.Label>
                        <div className="password-input-wrapper position-relative">
                          <Form.Control
                            type={showPassword.confirmPassword ? "text" : "password"}
                            name="confirmPassword"
                            placeholder="Enter confirm password"
                            value={formData.confirmPassword}
                            onChange={handleInputChange}
                            isInvalid={!!errors.confirmPassword}
                            required
                          />

                          {
                            showPassword.confirmPassword && (
                              <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, confirmPassword: !p.confirmPassword })) }}>
                                <EyeCloseIcon />
                              </span>
                            )
                          }
                          {
                            !showPassword.confirmPassword && (
                              <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, confirmPassword: !p.confirmPassword })) }}>

                                <EyeOpenIcon />
                              </span>
                            )
                          }
                        </div>
                        {errors.confirmPassword && (
                          <Form.Control.Feedback type="invalid">
                            {errors.confirmPassword}
                          </Form.Control.Feedback>
                        )}

                        {/* Match indicator */}
                        {formData.confirmPassword && formData.newPassword && (
                          <div className="mt-2">
                            {passwordsMatch ? (
                              <Alert variant="success" className="py-1 px-2 mb-0 small">
                                ✓ Passwords match
                              </Alert>
                            ) : (
                              <Alert variant="danger" className="py-1 px-2 mb-0 small">
                                ✗ Passwords do not match
                              </Alert>
                            )}
                          </div>
                        )}
                      </Form.Group>

                      {/* Submit Button */}
                      <div className="auth_btn">
                        <Button
                          variant="primary"
                          type="submit"
                          disabled={isSubmitting || !isValid}
                          className="w-100"
                        >
                          {isSubmitting ? (
                            <>
                              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                              Updating...
                            </>
                          ) : (
                            "Update Password"
                          )}
                        </Button>
                      </div>
                    </Form>
                  </div>

                </div>
                {/* <div className="auth_footer">
            <p>Don’t have account? <Link to='/'>Sign Up</Link></p>
          </div> */}
              </div>
            </div>
          </section>
        )
      }

    </>
  )
}