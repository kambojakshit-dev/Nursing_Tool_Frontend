import React, { useEffect, useState, useRef } from "react";
import "./CreateFAQ.css";

import { Button, Form, Modal } from "react-bootstrap";
import TextEditor from "../texteditor/TextEditor";
import { useCreateFAQ, useUpdateFAQ } from "../../hooks/User/User";
import type { FaqCreateProps, FAQUpdateProps } from "../../services/UserApi/UsetApi";
import { toast } from "sonner";

export interface CreateFAQComponentProps {
    open: boolean;
    onClose: () => void;
    editingData?: any;
}

export const CreateFAQ = ({ open, onClose, editingData }: CreateFAQComponentProps) => {
    const createFAQ = useCreateFAQ();
    const updateFAQ=useUpdateFAQ();

    const [question, setQuestion] = useState("");
    const [answer, setAnswer] = useState("");
    const [loading, setLoading] = useState(false);

    const editorRef = useRef<any>(null);

    const [isEditing, setIsEditing] = useState(false);
    const [editingId, setEditingId] = useState<string>('');

    const [errors, setErrors] = useState({
        question: "",
        answer: "",
    });

    /* ========= Detect Edit Mode ========= */
    useEffect(() => {
        if (editingData) {
            setIsEditing(true);
            setEditingId(editingData._id);
            setQuestion(editingData.faq || "");
            setAnswer(editingData.answer || "");
        }
    }, [editingData]);

    /* ========= Validation ========= */
    const validate = () => {
        const newErrors = {
            question: "",
            answer: "",
        };

        let isValid = true;

        if (!question.trim()) {
            newErrors.question = "Question is required";
            isValid = false;
        }

        const cleanAnswer = answer
            ?.replace(/<(.|\n)*?>/g, "")
            ?.trim();

        if (!cleanAnswer) {
            newErrors.answer = "Answer is required";
            isValid = false;
        }

        setErrors(newErrors);
        return isValid;
    };

    /* ========= Submit ========= */
    const handleSubmit = async () => {
        if (!validate()) return;
        try {
            setLoading(true);
            if(isEditing){
                const requestObjectc:FAQUpdateProps={
                    faqId:editingId,
                    faq:question,
                    answer:answer
                }
                await updateFAQ.mutateAsync(requestObjectc);
                toast.success("FAQ updated successfully")
            }else{

                const requestObject: FaqCreateProps = {
                    faq: question,
                    answer: answer
                }
                await createFAQ.mutateAsync(requestObject);
                toast.success("FAQ added successfully!")
            }
            resetForm();
                resetForm();
                onClose();
        } catch (err) {
            toast.error("Something went wrong!")
            console.error("FAQ save error", err);
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setQuestion("");
        setAnswer("");
        setErrors({ question: "", answer: "" });
        setIsEditing(false);
        setEditingId('');
        editorRef.current?.clear();
    };

    return (
        <Modal show={open} onHide={onClose}  centered className="common_modal">
            <Modal.Header closeButton>
                <Modal.Title>
                    <h2>{isEditing ? "Edit FAQ" : "Add FAQ"}</h2>
                </Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <Form>
                    <Form.Group className="custom_input_filled">
                        <Form.Label>Question</Form.Label>
                        <Form.Control
                            value={question}
                            isInvalid={!!errors.question}
                            onChange={(e) => {
                                setQuestion(e.target.value);
                                setErrors((prev) => ({ ...prev, question: "" }));
                            }}
                            placeholder="Enter FAQ question"
                        />
                        <Form.Control.Feedback type="invalid">
                            {errors.question}
                        </Form.Control.Feedback>
                    </Form.Group>

                    <Form.Group className="custom_input_filled mb-0">
                        <Form.Label>Answer</Form.Label>
                        <div className={errors.answer ? "border border-danger p-1" : ""}>
                            <TextEditor
                                value={answer}
                                onChange={(val) => {
                                    setAnswer(val);
                                    setErrors((prev) => ({ ...prev, answer: "" }));
                                }}
                                ref={editorRef}
                            />
                        </div>

                        {errors.answer && (
                            <div className="text-danger mt-1">
                                {errors.answer}
                            </div>
                        )}
                    </Form.Group>
                </Form>
            </Modal.Body>

            <Modal.Footer>
                <Button variant="secondary" onClick={()=>{resetForm();onClose()}}>
                    Cancel
                </Button>

                <Button
                    variant="primary"
                    onClick={handleSubmit}
                    disabled={loading}
                >
                    {loading
                        ? "Saving..."
                        : isEditing
                            ? "Update FAQ"
                            : "Save FAQ"}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};
