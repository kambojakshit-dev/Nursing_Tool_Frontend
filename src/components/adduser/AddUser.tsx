import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { useEffect, useState } from "react";
import type { CreateNurseProps, UpdateNurseProps } from "../../services/UserApi/UsetApi";
import { useCreateNurse, useGetUserRoleList, useUpdateNurse } from "../../hooks/User/User";
import { toast } from "sonner";
import { CircularLoader } from "../CircularLoader/CirularLoader";

export type AddUserModalProps = {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void | Promise<void>;
  dataToEdit: any,
  refetchUserList: any
};

const AddUserModal = ({ visible, onClose, dataToEdit, refetchUserList }: AddUserModalProps) => {
  const [errors, setErrors] = useState<Record<string, string>>({});
  const { data: rolelist } = useGetUserRoleList();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const createUser = useCreateNurse();
  const updateUser = useUpdateNurse();
  const [isCreateUpdateProcessing, setIsCreateUpdateProcessing] = useState<boolean>(false);
  useEffect(() => {
    if (rolelist) {
      if (!dataToEdit) {
        const role = rolelist?.data?.responseObject.find((x: any) => (x.roleType == 'systemuser'));
        setForm({
          firstName: "",
          lastName: "",
          email_address: "",
          password: "",
          role: role?._id,
        })
      }
    }
  }, [rolelist])
  useEffect(() => {
    if (dataToEdit) {
      setIsEditing(true);
      setForm({
        firstName: dataToEdit?.firstName,
        lastName: dataToEdit?.lastName,
        email_address: dataToEdit?.email,
        password: dataToEdit?.password,
        role: dataToEdit?.roleID
      });
    }
  }, [dataToEdit]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!form.firstName.trim()) newErrors.firstName = "First name is required";
    if (!form.lastName.trim()) newErrors.lastName = "Last name is required";

    if (!form.email_address.trim()) {
      newErrors.email_address = "Email is required";
    } else if (!/^\S+@\S+\.\S+$/.test(form.email_address)) {
      newErrors.email_address = "Invalid email format";
    }

  
    if (!form.role) newErrors.role = "Role is required";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    email_address: "",
    password: "",
    role: "",
  });

  /* ===================== INPUT HANDLER ===================== */
  const handleInput = (e: any) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    // 👇 Clear error for this field while typing
    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  /* ===================== SUBMIT HANDLER ===================== */
  const handleSubmit = async () => {
    if (!validateForm()) return;

    if (!isEditing) {
      const requestObject: CreateNurseProps = {
        firstName: form.firstName,
        lastName: form.lastName,
        email: form.email_address,
        password: form.password,
        roleId: form.role
      };

      try {
        setIsCreateUpdateProcessing(true);
        await createUser.mutateAsync(requestObject);
        toast.success("User created Successfully!");
        setIsCreateUpdateProcessing(false);
        formReset();
        refetchUserList();
        onClose();
      } catch (error: any) {
        if (error?.response?.data?.message) {
          toast.error(error?.response?.data?.message);
        } else {
          setIsCreateUpdateProcessing(false);
          toast.error("Something went wrong!");
        }
      }
    } else {
      const requestObject: UpdateNurseProps = {
        firstName: form.firstName,
        lastName: form.lastName,
        userId: dataToEdit.id
      };

      try {
        setIsCreateUpdateProcessing(true);
        await updateUser.mutateAsync(requestObject);
        toast.success("User updated Successfully!");
        setIsCreateUpdateProcessing(false);
        formReset();
        refetchUserList();
        onClose();
      } catch (error: any) {
        setIsCreateUpdateProcessing(false);
        toast.error("Something went wrong!");
      }
    }
  };

  const onFormClose = () => {
    formReset();
    onClose();
  };

  const formReset = () => {
    setForm({
      firstName: "",
      lastName: "",
      email_address: "",
      password: "",
      role: "",
    });
    setIsEditing(false);
    setErrors({});
  };

  return (
    <Modal centered show={visible} onHide={onFormClose} className="common_modal">
      <Modal.Header closeButton>
        <Modal.Title><h2>{isEditing ? "Update User" : "Add New User"}</h2></Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form autoComplete="off">
          <Row>
            {/* BASIC INFO */}
            <Col md={6}>
              <Form.Group className="custom_input_filled">
                <Form.Label>First Name</Form.Label>
                <Form.Control
                  type="text"
                  name="firstName"
                  value={form.firstName}
                  onChange={handleInput}
                  isInvalid={!!errors.firstName}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.firstName}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="custom_input_filled">
                <Form.Label>Last Name</Form.Label>
                <Form.Control
                  type="text"
                  name="lastName"
                  value={form.lastName}
                  onChange={handleInput}
                  isInvalid={!!errors.lastName}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.lastName}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="custom_input_filled">
                <Form.Label>Email</Form.Label>
                <Form.Control
                  type="email"
                  name="email_address"
                  value={form.email_address}
                  onChange={handleInput}
                  disabled={isEditing}
                  isInvalid={!!errors.email_address}
                  required
                />
                <Form.Control.Feedback type="invalid">
                  {errors.email_address}
                </Form.Control.Feedback>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group className="custom_input_filled">
                <Form.Label>Role</Form.Label>
                <Form.Select
                  name="role"
                  value={form.role}
                  onChange={handleInput}
                  disabled={isEditing}
                  isInvalid={!!errors.role}
                  required
                >
                  <option value="">Select Role</option>
                  {rolelist?.data?.responseObject
                    ?.filter((data: any) => data.roleType == 'systemuser')
                    ?.map((element: any) => (
                      <option key={element?._id} selected={element?.roleType == 'systemuser'} value={element?._id}>
                        {element?.name}
                      </option>
                    ))
                  }
                </Form.Select>
                 
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>

      <Modal.Footer className="pt-3">
        <Button variant="secondary" onClick={onFormClose}>
          Cancel
        </Button>
        <Button
          variant="primary"
          onClick={handleSubmit}
          disabled={isCreateUpdateProcessing}
        >
          {isCreateUpdateProcessing ? (
            <CircularLoader size={20} color="white" />
          ) : isEditing ? (
            "Update"
          ) : (
            "Add User"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default AddUserModal;