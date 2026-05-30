import { Mail, MapPin, Phone } from 'lucide-react'
import  { useEffect, useState } from 'react'
import { Button, Col, Form, Row } from 'react-bootstrap'
import './contactUs.scss'
import { toast } from 'sonner';
import { useGetuserProfileDetails, useSendContactRequest } from '../../hooks/User/User';
import type { SendContactRequestProps } from '../../services/UserApi/UsetApi';
 

export const ContactUs = () => {
    const sendContactRequest=useSendContactRequest();
  const [formData, setFormData] = useState({
    subject: '',
    message: ''
  });
  const [user,setUser]=useState<any>();
   const {data:userDetails}=useGetuserProfileDetails();
  useEffect(()=>{
    if(userDetails){
        setUser(userDetails?.data?.responseObject)
    }
  },[userDetails])
  const [loading, setLoading] = useState(false);

  const handleChange = (e:any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e:any) => {
    e.preventDefault();

    const { subject, message } = formData;

    if (!subject || !message) {
      toast.error("Please fill all fields");
      return;
    }

    try {
      setLoading(true);
        const requestObject:SendContactRequestProps={
            subject:subject,
            message:message
        }
            await sendContactRequest.mutateAsync(requestObject);

      // Reset form
      setFormData({
        subject: '',
        message: ''
      });
      toast.success("Request has been sent successfully!")
    } catch (error) {
      console.error("Contact request error:", error);
      toast.error("Failed to send message. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Row>
        <Col className='mx-auto' lg={12} xl={12} xxl={10}>
          <Row>
            <Col md={8} className='mb-xl-0 mb-3'>
              <div className="common_card">
                <div className="top_bar_tittle mb_20">
                  <h2>Contact Us</h2>
                </div>

                <Form onSubmit={handleSubmit}>
                  {/* Full Name */}
                  <Form.Group className="custom_input_filled">
                    <Form.Label>Full Name</Form.Label>
                    <Form.Control
                      type="text"
                      name="fullName"
                      value={user?.firstName + " " + user?.lastName}
                      disabled
                    />
                  </Form.Group>

                  {/* Email */}
                  <Form.Group className="custom_input_filled">
                    <Form.Label>Email Address</Form.Label>
                    <Form.Control
                      type="email"
                      name="email_address"
                      value={user?.email}
                      disabled
                    />
                  </Form.Group>

                  {/* Subject */}
                  <Form.Group className="custom_input_filled">
                    <Form.Label>Subject</Form.Label>
                    <Form.Control
                      type="text"
                      name="subject"
                      value={formData.subject}
                      onChange={handleChange}
                      placeholder="Enter subject"
                    />
                  </Form.Group>

                  {/* Message */}
                  <Form.Group className="custom_input_filled">
                    <Form.Label>Message</Form.Label>
                    <Form.Control
                      as="textarea"
                      rows={4}
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Write your message"
                    />
                  </Form.Group>

                  {/* Submit */}
                  <div className="d-grid">
                    <Button
                      variant="primary"
                      type="submit"
                      disabled={loading}
                    >
                      {loading ? "Sending..." : "Send Message"}
                    </Button>
                  </div>
                </Form>
              </div>
            </Col>

            {/* Right Panel */}
            <Col md={4}>
              <div className="common_card">
                <div className="top_bar_tittle mb_20">
                  <h2>Reach Us</h2>
                </div>
                <div className='contact_info_list'>
                  <div className="contact_info">
                    <div className="contact_info_icon">
                      <Mail size={18} />
                    </div>
                    <p>support@example.com</p>
                  </div>
                  <div className="contact_info">
                    <div className="contact_info_icon">
                      <Phone size={18} />
                    </div>
                    <p>+91 123456789</p>
                  </div>
                  <div className="contact_info">
                    <div className="contact_info_icon">
                      <MapPin size={18} />
                    </div>
                    <p>1234, New York, Western Street</p>
                  </div>
                </div>
              </div>
            </Col>

          </Row>
        </Col>
      </Row>
    </>
  );
};

 
