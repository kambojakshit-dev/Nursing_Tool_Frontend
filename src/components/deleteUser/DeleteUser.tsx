import { Modal, Button } from "react-bootstrap";

export type DeleteConfirmationModalProps = {
  show: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title?: string;
  message?: string;
  isLoading?: boolean;
  userName?: string;
  userEmail?: string;
};

export const DeleteConfirmationModal = ({
  show,
  onClose,
  onConfirm,
  title = "Confirm Delete",
  message = "Are you sure you want to delete this user?",
  isLoading = false,
  userName = "",
  userEmail = ""
}: DeleteConfirmationModalProps) => {
  return (
    <Modal centered show={show} onHide={onClose} className="common_modal">
      <Modal.Header closeButton>
        <Modal.Title><h2>{title}</h2></Modal.Title>
      </Modal.Header>
      
      <Modal.Body>
        <div className="text-center">
          {/* <div className="mb-3">
            <i className="bi bi-exclamation-triangle text-warning" style={{ fontSize: "3rem" }}></i>
          </div> */}
          <div className="top_bar_tittle">
            <p>{message}</p>
          </div>
          
          {(userName || userEmail) && (
            <div className="alert alert-warning mt-3 mb-0">
              <div className="fw-bold">User Details:</div>
              {userName && <div>Name: {userName}</div>}
              {userEmail && <div>Email: {userEmail}</div>}
            </div>
          )}
          
          {/* <p className="text-danger mt-3 mb-0">
            <small>This action cannot be undone.</small>
          </p> */}
        </div>
      </Modal.Body>
      
      <Modal.Footer className="justify-content-end">
        <Button 
          variant="secondary" 
          onClick={onClose}
          disabled={isLoading}
        >
          Cancel
        </Button>
        <Button 
          variant="danger" 
          onClick={onConfirm}
          disabled={isLoading}
        >
          {isLoading ? (
            <>
              <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
              Deleting...
            </>
          ) : (
            "Delete User"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};