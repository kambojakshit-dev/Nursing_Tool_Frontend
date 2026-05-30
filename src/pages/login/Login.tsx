// src/pages/login/Login.jsx

import "react-toastify/dist/ReactToastify.css";

import { Link, useNavigate } from "react-router-dom";
import loginVideo from '../../assets/img/loginVideo.mp4';
import "./login.scss";
import { Button, Form } from "react-bootstrap";
import { useState } from "react";
import { useLogin } from "../../hooks/Authentication/useAuthentication";
import { toast } from "sonner";
import { type LoginProps } from "../../services/UserApi/UsetApi";
import { useAuth } from "../../auth/AuthProvide";
import { EyeCloseIcon, EyeOpenIcon } from "../../assets/icons/Icons";


function Login() {
  const navigate = useNavigate();
  const loginuser = useLogin();
  const { login } = useAuth();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    userType: "nurse" // Default value
  });
   const [showPassword, setShowPassword] = useState({
      password: false
    });
  
  const [errors, setErrors] = useState<any>({});
  const [loading, setLoading] = useState(false);
  
  const handleChange = (e: any) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    // clear error on typing
    setErrors({
      ...errors,
      [e.target.name]: "",
    });
  };
  
  const validate = () => {
    let tempErrors: any = {};

    if (!formData.email) {
      tempErrors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      tempErrors.email = "Enter a valid email";
    }

    if (!formData.password) {
      tempErrors.password = "Password is required";
    } else if (formData.password.length < 6) {
      tempErrors.password = "Password must be at least 6 characters";
    }
    
    if (!formData.userType) {
      tempErrors.userType = "Please select a user type";
    }

    setErrors(tempErrors);
    return Object.keys(tempErrors).length === 0;
  };
  
  const handleSubmit = async (e: any) => {
    e.preventDefault();

    if (!validate()) return;

    setLoading(true);

    try {
      const requestObject: LoginProps = {
        email: formData.email,
        password: formData.password,
        userType: formData.userType // Include userType in payload
      }
      const res = await loginuser.mutateAsync(requestObject);
      toast.success("Login successful");
      login(res?.data?.responseObject?.user)
      if (res?.data?.responseObject?.user?.userType == 'admin') {
        navigate("/admin/dashboard");
      } else {
        navigate('/user/dashboard')
      }

    } catch (error: any) {
      toast.error(
        error?.response?.data?.message || "Invalid credentials"
      );
    } finally {
      setLoading(false);
    }
  };


  return (
    <section className="login_sec">
      <div className="login_wrapper">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={loginVideo} type="video/mp4" />
          Your browser does not support the video tag.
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
                  <p>Welcome back! Please enter your details.</p>
                </div>
              </div>
              <Form className="form" onSubmit={handleSubmit}  >
                {/* EMAIL */}
                <Form.Group className="custom_input_filled" controlId="">
                  <Form.Label className="required">Email</Form.Label>
                  <Form.Control
                    type="email"
                    name="email"
                    placeholder="Enter Email"
                    value={formData?.email}
                    onChange={handleChange}
                    required
                    isInvalid={!!errors.email}
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.email}
                  </Form.Control.Feedback>
                </Form.Group>

                {/* PASSWORD */}
                <Form.Group className="custom_input_filled" controlId="">
                  <Form.Label className="required">Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword.password ? "text" : "password"}
                      name="password"
                      placeholder="Enter password"
                      value={formData?.password}
                      onChange={handleChange}
                      required
                      isInvalid={!!errors.password}
                    />
                    {showPassword.password && (
                      <span className="view_btn" onClick={()=>{setShowPassword((p)=>({...p,password:false}))}}>
                        <EyeCloseIcon/>
                      </span>
                    )}
                    {!showPassword.password && (
                      <span className="view_btn" onClick={()=>{setShowPassword((p)=>({...p,password:true}))}}>
                        <EyeOpenIcon/>
                      </span>
                    )}
                    <Form.Control.Feedback type="invalid">
                      {errors.password}
                    </Form.Control.Feedback>
                  </div>
                </Form.Group>

                {/* USER TYPE SELECTION */}
                <Form.Group className="custom_input_filled" controlId="userType">
                  <Form.Label className="required">Login As</Form.Label>
                  <div className="user-type-buttons">
                    <button
                      type="button"
                      className={`user-type-btn ${formData.userType === "nurse" ? "active-user" : ""}`}
                      onClick={() => {
                        setFormData({...formData, userType: "nurse"});
                        setErrors({...errors, userType: ""});
                      }}
                    >
                      Nurse
                    </button>
                    <button
                      type="button"
                      className={`user-type-btn ${formData.userType === "admin" ? "active-admin" : ""}`}
                      onClick={() => {
                        setFormData({...formData, userType: "admin"});
                        setErrors({...errors, userType: ""});
                      }}
                    >
                      Admin
                    </button>
                  </div>
                  {errors.userType && (
                    <div className="text-danger" style={{ fontSize: '0.875rem', marginTop: '0.25rem' }}>
                      {errors.userType}
                    </div>
                  )}
                </Form.Group>

                <div className="forget_password text-end">
                  <Link to='/forgot-password'>Forgot Password</Link>
                </div>
                
                {/* SUBMIT */}
                <div className="auth_btn">
                  <Button type="submit" variant="primary" disabled={loading} className="">
                    {loading ? "Logging in..." : "Log In"}
                  </Button>
                </div>
              </Form>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default Login;