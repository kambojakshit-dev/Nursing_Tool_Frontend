import { useEffect, useState } from "react";
import { Spinner } from "react-bootstrap";
import Accordion from "react-bootstrap/Accordion";
import './FAQ.scss'
import {
  Button,

} from "react-bootstrap";
import { CreateFAQ } from "../../components/createFAQ/CreateFAQ";
import { useDeleteFAQ, useGetFAQList } from "../../hooks/User/User";
import { toast } from "sonner";
import { useAuth } from "../../auth/AuthProvide";
import { Edit, Pencil, Trash2 } from "lucide-react";

export const FAQ = () => {
  const { user } = useAuth();
  const role = user?.userType;
  const { data: faqList, refetch: refetchFAQ } = useGetFAQList();
  const deleteFAQ = useDeleteFAQ();
  const [faqs, setFaqs] = useState<any>([]);
  const [editItem, setEditItem] = useState<any>()
  const [loading, setLoading] = useState(true);
  const [activeKey, setActiveKey] = useState("0"); // always one open
  const [showCreateFAQ, setShowCreateFAQ] = useState(false);
  useEffect(() => {
    if (faqList) {
      setFaqs(faqList?.data?.responseObject)
    }
  }, [faqList])


  const handleSelect = (eventKey: any) => {
    if (eventKey !== null) {
      setActiveKey(eventKey);
    }
  };
  const onEdit = (item: any) => {
    setEditItem(item);
    setShowCreateFAQ(true)
  }
  const onDelete = async (item: any) => {
    try {
      await deleteFAQ.mutateAsync(item?._id);
      refetchFAQ();
      toast.success("Item deleted successfully!")
    } catch (error) {
      toast.error("Something went wrong! Please try again later.")
    }
  }
  return (
    <>
      <div className="common_card">
        <div className="top_bar_flx">
          <div className="top_bar_tittle">
            <h2>Frequently Asked Questions</h2>
          </div>
          <div className="top_right_flx">
            {
              role == 'admin' && (
                <Button variant="primary" size="sm" onClick={() => { setShowCreateFAQ(true) }}>Create FAQ</Button>
              )
            }
          </div>
        </div>

        {/* Loader */}
        {/* {loading && (
        <div className="faq-loader">
          <Spinner animation="border" />
          </div>
      )} */}

        {/* Empty state */}
        {!loading && faqs.length === 0 && (
          <p className="faq-empty">No FAQs available at the moment.</p>
        )}

        {/* FAQ list */}
        {faqs.length > 0 && (
          <Accordion
            activeKey={activeKey}
            onSelect={handleSelect}
            defaultActiveKey="0"
            className="common_accordian"
          >
            {faqs.map((faq: any, index: number) => (
              <Accordion.Item
                eventKey={String(index)}
                key={faq._id || index}
              >
                <Accordion.Header>
                  {faq.faq}
                </Accordion.Header>

                <Accordion.Body>
                  <div
                    dangerouslySetInnerHTML={{
                      __html: faq.answer,
                    }}
                  />
                  {
                    role == 'admin' && (
                      <>
                        <div className="accodian_action_btn">
                          <Button variant="secondary" className="" size="sm" onClick={() => { onEdit(faq) }}>
                            <Pencil size={18} />
                          </Button>
                          <Button variant="danger" size="sm" onClick={() => { onDelete(faq) }}>
                            <Trash2 size={18} />
                          </Button>
                        </div>
                      </>
                    )
                  }
                </Accordion.Body>

              </Accordion.Item>
            ))}
          </Accordion>
        )}
      </div>
      <CreateFAQ
        open={showCreateFAQ}
        onClose={() => { refetchFAQ(), setShowCreateFAQ(false) }}
        editingData={editItem}
      />
    </>
  );
};
