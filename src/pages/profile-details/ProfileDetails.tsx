import "./ProfileDetails.scss";

import { useEffect, useRef, useState } from "react";


import { toast } from "sonner";
import { useAuth } from "../../auth/AuthProvide";
import { useGetuserProfileDetails, useUpdateNurse, useUpdateUserPassword } from "../../hooks/User/User";
import type { UpdateNurseProps, UpdateUserPasswordProps } from "../../services/UserApi/UsetApi";
import { FaCamera } from "react-icons/fa";
import { getInitials } from "../../comman/Getinitials";
import { validatePassword } from "../../comman/PasswordValidator";
import { CircularLoader } from "../../components/CircularLoader/CirularLoader";
import { Button } from "react-bootstrap";
import Form from 'react-bootstrap/Form';
import { EyeCloseIcon, EyeOpenIcon } from "../../assets/icons/Icons";
export const ProfilePage = () => {

  const { data: userDetails } = useGetuserProfileDetails();
  const updateUserPassword = useUpdateUserPassword();
  const [isPasswordUpdating, setIsPasswordUpdating] = useState<boolean>(false);
  const [isProfileUpadating, setIsProfileUpdating] = useState<boolean>(false);
  const updateUserData = useUpdateNurse();
  const [user, setUser] = useState<any>();
  useEffect(() => {
    if (userDetails) {
      setUser(userDetails?.data?.responseObject)
      setFormData({
        firstName: userDetails?.data?.responseObject?.firstName,
        lastName: userDetails?.data?.responseObject?.lastName
      })
      setProfileAvatar(userDetails?.data?.responseObject?.profilePicUrl)
    }
  }, [userDetails])
  const [formData, setFormData] = useState<any>();
  const [editMode, setEditMode] = useState<any>(null);
  const [errorMessage, setErrorMessage] = useState<any>();

  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState({
    current: false,
    new: false,
    confirm: false,
  });


  const handleChange = (e: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleSave = async () => {
    try {
      const requestObject: UpdateNurseProps = {
        firstName: formData?.firstName,
        lastName: formData?.lastName,
        userId: user?.id,
      }
      if (binaryData) {
        requestObject.profilePic = binaryData
      }
      setIsProfileUpdating(true)
      await updateUserData.mutateAsync(requestObject);
      toast.success("User details updated successfully!")
      setEditMode(null);
      setIsProfileUpdating(false)
    } catch (error) {
      setIsProfileUpdating(false)
      console.error("Failed to update profile", error);
    } finally {
      setIsProfileUpdating(false)
    }
  };

  const handleChangePassword = async () => {
    setErrorMessage("");

    const { currentPassword, newPassword, confirmPassword } = passwordData;

    if (!currentPassword || !newPassword || !confirmPassword) {
      setErrorMessage("* All fields are required");
      return;
    }

    const passwordError = validatePassword(newPassword);
    if (passwordError) {
      setErrorMessage(passwordError);
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage("* Passwords do not match");
      return;
    }

    setIsPasswordUpdating(true)
    try {
      const requestObject: UpdateUserPasswordProps = {
        oldPassword: currentPassword,
        newPassword: newPassword,
        userId: user?.id
      }
      const updated: any = await updateUserPassword.mutateAsync(requestObject);
      if (updated?.data?.message) {
        toast.success(updated?.data?.message)
      } else {
        toast.success("Password updated successfully!")
      }
      setIsPasswordUpdating(false)
      setPasswordData({
        newPassword: "",
        currentPassword: "",
        confirmPassword: ""
      })
      setEditMode(null)
    } catch (error: any) {
      setIsPasswordUpdating(false)

      toast.error(error?.response?.data?.message)
    }
  };

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileAvatar, setProfileAvatar] = useState<string>("");
  const [binaryData, setBinaryData] = useState<any>()
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;
    setBinaryData(file)
    // ✅ Validate image type
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file");
      return;
    }

    // ✅ Validate size (2MB example)
    if (file.size > 10 * 1024 * 1024) {
      alert("Image size should be less than 2MB");
      return;
    }

    // ✅ Preview image
    const imageUrl = URL.createObjectURL(file);
    setProfileAvatar(imageUrl);

    // 🔥 Later: send `file` to API / S3
  };
  return (
    <>
      <div className="common_card">
        {/* Top heading */}
        <div className="top_bar_flx mb_20">
          <div className="top_bar_tittle">
            <h2>Profile Details</h2>
            <p>View and manage your personal information</p>
          </div>
        </div>

        {/* Profile card */}
        <div className="profile_card flex-column flex-sm-row">
          <div className="profile_avatar">
            {
              profileAvatar ? (
                <img src={profileAvatar} alt="Profile" style={{ objectFit: 'cover' }} />

              ) :
                (
                  <div className="details_inti">
                    <span>{getInitials(user?.firstName, user?.lastName)}</span>
                  </div>
                )
            }
            {
              editMode == 'profile' && (
                <>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    id="profileImageInput"
                    hidden
                    onChange={handleImageChange}
                  />

                  {/* Camera Button */}
                  <button
                    className="camera_btn"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <FaCamera />
                  </button>
                </>
              )
            }
          </div>

          <div className="profile_details">
            {editMode === null && (
              <>
                <div className="name-row">
                  <h2 className="profile_name">
                    {user?.firstName ?? ''} {user?.lastName}
                    <span className="role-badge">{user?.roleName}</span>
                  </h2>
                </div>

                <div className="stats_txt mb-2">
                  <h3>Email</h3>
                  <p>{user?.email}</p>
                </div>
                <div className="d-flex gap-2">
                  <Button variant="primary" size="sm" onClick={() => setEditMode("profile")}>Edit Profile</Button>
                  <Button variant="secondary" size="sm" onClick={() => setEditMode("password")}>Change Password</Button>
                </div>
              </>
            )}

            {editMode === "profile" && (
              <>
                <Form.Group className="custom_input_filled">
                  <Form.Label>First Name</Form.Label>
                  <Form.Control
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                  />
                </Form.Group>

                <Form.Group className="custom_input_filled">
                  <Form.Label>Last Name</Form.Label>
                  <Form.Control
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                  />
                </Form.Group>

                <div className="action-buttons">
                  <Button variant="secondary" size="sm" style={{ minWidth: "80px" }} onClick={() => setEditMode(null)}>Cancel</Button>
                  <Button variant="primary" size="sm" style={{ minWidth: "80px" }} disabled={isProfileUpadating} onClick={handleSave}>
                    {
                      !isProfileUpadating && (
                        "Save"
                      )
                    }
                    {
                      isProfileUpadating && (
                        <CircularLoader size={20} color="white" />
                      )
                    }
                  </Button>
                </div>
              </>
            )}

            {editMode === "password" && (
              <>
                {/* Current Password */}
                <Form.Group className="custom_input_filled">
                  <Form.Label>Current Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword.current ? "text" : "password"}
                      value={passwordData.currentPassword}
                      placeholder="Enter current password"
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          currentPassword: e.target.value,
                        })
                      }
                    />
                    {
                      showPassword.current && (
                        <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, current: !p.current })) }}>
                          <EyeCloseIcon />
                        </span>
                      )
                    }
                    {
                      !showPassword.current && (
                        <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, current: !p.current })) }}>

                          <EyeOpenIcon />
                        </span>
                      )
                    }
                    {/* <button
                      type="button"
                      className="view_btn"
                      onClick={() =>
                        setShowPassword((p) => ({ ...p, current: !p.current }))
                      }
                    >
                      {showPassword.current ? "Hide" : "View"}
                    </button> */}
                  </div>
                </Form.Group>

                {/* New Password */}
                <Form.Group className="custom_input_filled">
                  <Form.Label>Set a new Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword.new ? "text" : "password"}
                      value={passwordData.newPassword}
                      placeholder="Enter new password"
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          newPassword: e.target.value,
                        })
                      }
                    />
                    {
                      showPassword.new && (
                        <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, new: !p.new })) }}>
                          <EyeCloseIcon />
                        </span>
                      )
                    }
                    {
                      !showPassword.new && (
                        <span className="view_btn" onClick={() => { setShowPassword((p) => ({ ...p, new: !p.new })) }}>

                          <EyeOpenIcon />
                        </span>
                      )
                    }
                    
                  </div>
                </Form.Group>

                {/* Confirm New Password */}
                <Form.Group className="custom_input_filled">
                  <Form.Label>Confirm New Password</Form.Label>
                  <div className="position-relative">
                    <Form.Control
                      type={showPassword.confirm ? "text" : "password"}
                      value={passwordData.confirmPassword}
                      placeholder="Re-enter new password"
                      onChange={(e) =>
                        setPasswordData({
                          ...passwordData,
                          confirmPassword: e.target.value,
                        })
                      }
                    />
                    {
                      showPassword.confirm && (
                        <span className="view_btn" onClick={() => {  setShowPassword((p) => ({ ...p, confirm: !p.confirm })) }}>
                          <EyeCloseIcon />
                        </span>
                      )
                    }
                    {
                      !showPassword.confirm && (
                        <span className="view_btn" onClick={() => {  setShowPassword((p) => ({ ...p, confirm: !p.confirm })) }}>

                          <EyeOpenIcon />
                        </span>
                      )
                    }
                   
                  </div>
                  <p className="errMsg"> {errorMessage} </p>
                </Form.Group>


                <div className="action-buttons">
                  <Button variant="secondary" size="sm" onClick={() => setEditMode(null)}>Cancel</Button>
                  <Button variant="primary" size="sm" disabled={isPasswordUpdating} onClick={handleChangePassword}>
                    {
                      !isPasswordUpdating && (
                        "Update password"
                      )
                    }
                    {
                      isPasswordUpdating && (
                        <CircularLoader size={20} color="white" />
                      )
                    }
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

