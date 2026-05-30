import { Col, Modal, Row } from "react-bootstrap";

export interface UserData {
    username: string;
    email: string;
    subject: string;
    message: string;
    submittedOn: string;
}
export interface ContactDetailViewPopupProps {
    open: boolean;
    onClose: () => void;
    userData: UserData
}
export const ContactDetailViewPopUp = ({ open, onClose, userData }: ContactDetailViewPopupProps) => {
    return (
        <>
            <Modal show={open} onHide={onClose} centered className="common_modal">
                <Modal.Header closeButton>
                    <Modal.Title>
                        <h2> Contact Request Details</h2>
                    </Modal.Title>
                </Modal.Header>

                <Modal.Body>
                    <Row className="g-3">
                        <Col md={6}>
                            <div className="stats_txt">
                                <p>Full Name</p>
                                <h3>{userData?.username ?? ''}</h3>
                            </div>
                        </Col>
                        <Col md={6}>
                            <div className="stats_txt">
                                <p>Email</p>
                                <h3>{userData?.email ?? ''}</h3>
                            </div>
                        </Col>
                        <Col md={6}>
                            <div className="stats_txt">
                                <p>Subject</p>
                                <h3>{userData?.subject ?? ''}</h3>
                            </div>
                        </Col>
                        <Col md={6}>
                            <div className="stats_txt">
                                <p>Submitted On</p>
                                <h3>{new Date(userData?.submittedOn).toLocaleString() ?? ''}</h3>
                            </div>
                        </Col>
                        <Col md={12}>
                            <div className="stats_txt">
                                <p>Message</p>
                                <h3>{userData?.message ?? ''}</h3>
                            </div>
                        </Col>
                    </Row>
                </Modal.Body>
            </Modal>
        </>
    )
}