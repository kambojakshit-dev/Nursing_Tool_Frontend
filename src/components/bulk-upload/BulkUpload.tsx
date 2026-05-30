import { Button, Form, Modal } from "react-bootstrap";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import './BulkUpload.scss'
import * as XLSX from "xlsx";
import { useBulkUploadNurse } from "../../hooks/User/User";

export type BulkUploadProps = {
    open: boolean;
    onClose: () => void;
};

export const BulkUpload = ({ open, onClose }: BulkUploadProps) => {
    const [uploading, setUploading] = useState(false);
    const [errors, setErrors] = useState<any>([]);
    const bulkUpload = useBulkUploadNurse();
    const [fileToUpload, setFiletoUpload] = useState<any>();
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Add this state at the top of your component
    // Add this state at the top of your component

    // Add this state at the top of your component
    const [isProcessing, setIsProcessing] = useState(false);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        // Prevent processing multiple files at once
        if (isProcessing) return;

        const inputElement = e.target;
        const file = inputElement.files?.[0];

        // CRITICAL: Reset the input FIRST before any processing
        inputElement.value = "";

        if (!file) return;

        // Validate file type
        const isExcel =
            file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" ||
            file.type === "application/vnd.ms-excel" ||
            file.name.endsWith('.xlsx') ||
            file.name.endsWith('.xls');

        if (!isExcel) {
            toast.error("Please select a valid Excel file");
            return;
        }

        setIsProcessing(true);

        // Clear previous state BEFORE processing
        setErrors([]);
        setFiletoUpload(null);

        try {
            // Read file as ArrayBuffer
            const arrayBuffer = await file.arrayBuffer();
            const uint8Array = new Uint8Array(arrayBuffer);

            // ====== CRITICAL: Check file signature FIRST ======
            const isPKZip = uint8Array[0] === 0x50 && uint8Array[1] === 0x4B; // Modern .xlsx (PK zip)
            const isOldExcel = uint8Array[0] === 0xD0 && uint8Array[1] === 0xCF; // Old .xls
            const isXML = uint8Array[0] === 0x3C; // XML/HTML file (starts with <)

            // Log for debugging
            const signature = Array.from(uint8Array.slice(0, 4)).map(b => '0x' + b.toString(16).padStart(2, '0')).join(' ');

            // STOP IMMEDIATELY if it's not a valid Excel file
            if (isXML) {
                toast.error("This file is HTML/XML, not Excel. Please open in Excel and Save As .xlsx");
                setIsProcessing(false);
                return; // EXIT HERE - don't proceed to XLSX.read()
            }

            if (!isPKZip && !isOldExcel) {
                toast.error("Invalid Excel file format. Please use a valid .xlsx or .xls file.");
                setIsProcessing(false);
                return; // EXIT HERE - don't proceed to XLSX.read()
            }

            // Only proceed to parse if we have a valid Excel signature

            // Parse workbook with specific options
            const workbook = XLSX.read(uint8Array, {
                type: "array",
                cellDates: false,
                cellNF: false,
                cellStyles: false,
                cellHTML: false,
                sheetStubs: false,
                bookDeps: false,
                bookSheets: false,
                bookProps: false
            });

            if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
                toast.error("No sheets found in Excel file");
                setIsProcessing(false);
                return;
            }

            const sheetName = workbook.SheetNames[0];
            const sheet = workbook.Sheets[sheetName];

            if (!sheet) {
                toast.error("Unable to read sheet data");
                setIsProcessing(false);
                return;
            }

            const rows = XLSX.utils.sheet_to_json(sheet, {
                defval: "",
                raw: false,
                dateNF: 'yyyy-mm-dd'
            });

            if (!rows || rows.length === 0) {
                toast.error("No data found in Excel file");
                setIsProcessing(false);
                return;
            }


            // Validate rows
            const errors: string[] = [];
            const emailSet = new Set<string>();

            rows.forEach((row: any, index: number) => {
                const rowNumber = index + 2;
                const firstName = String(row.firstName || "").trim();
                const lastName = String(row.lastName || "").trim();
                const email = String(row.email || "").trim().toLowerCase();
                const password = String(row.password || "").trim();

                if (!firstName || !lastName || !email || !password) {
                    errors.push(`Row ${rowNumber}: All fields are mandatory`);
                    return;
                }

                const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
                if (!emailRegex.test(email)) {
                    errors.push(`Row ${rowNumber}: Invalid email format`);
                }

                if (emailSet.has(email)) {
                    errors.push(`Row ${rowNumber}: Duplicate email found`);
                } else {
                    emailSet.add(email);
                }
            });

            if (errors.length > 0) {
                setErrors(errors);
                setIsProcessing(false);
                return;
            }

            // Success
            setErrors([]);
            setFiletoUpload(file);
            toast.success(`File validated successfully! ${rows.length} rows found.`);

        } catch (error: any) {
            console.error("Detailed error:", {
                message: error.message,
                stack: error.stack,
                name: error.name
            });

            // This should never happen now because we check before XLSX.read()
            if (error.message?.includes("Invalid HTML") || error.message?.includes("could not find")) {
                toast.error("File format error. The file is not a valid Excel file.");
            } else {
                toast.error("Error processing Excel file.");
            }

            setErrors([]);
            setFiletoUpload(null);
        } finally {
            setIsProcessing(false);
        }
    }
    const upload = async () => {
        setUploading(true);
        try {
            await bulkUpload.mutateAsync(fileToUpload);
            setUploading(false);
            toast.success("File uploaded successfully");
            close();
            if (fileInputRef.current) {
                fileInputRef.current.value = "";
            }
            setFiletoUpload(null);
        } catch (error: any) {
            toast.error("Error while uploading the file! Please try again later");
            setUploading(false);
        }
    };
    const close = () => {
        setErrors([])
        onClose()
    }
    return (
        <Modal show={open} onHide={close} size="lg"  className="common_modal">
            <Modal.Header closeButton>
                <Modal.Title><h2>Bulk Upload</h2></Modal.Title>
            </Modal.Header>

            <Modal.Body>
                <Form autoComplete="off">
                    <Form.Group className="custom_input_filled mb-0">
                        <Form.Label>Upload Excel File</Form.Label>
                        <Form.Control
                            type="file"
                            name="excelFile"
                            accept=".xls,.xlsx"
                            ref={fileInputRef}
                            onChange={handleFileChange}
                        />
                        <Form.Text className="text-muted">
                            Upload Excel file with columns: firstName, lastName, email, password
                        </Form.Text>
                        <br />
                        <Form.Text className="">
                            <a href="assets/Correct_Nurse_data.xlsx" download className="highlighted_txt">
                                Download Sample Excel
                            </a>
                        </Form.Text>
                    </Form.Group>
                </Form>

                {errors && errors?.length > 0 && (
                    <div className="mt-3">
                        {errors?.map((ele: any, index: number) => (
                            <div key={index} className="errorMessage p-2 mb-1 bg-danger text-white rounded">
                                {ele}
                            </div>
                        ))}
                    </div>
                )}
            </Modal.Body>

            <Modal.Footer>
                <Button
                    variant="secondary"
                    onClick={close}
                    disabled={uploading}
                >
                    Cancel
                </Button>
                <Button
                    variant="primary"
                    onClick={upload}
                    disabled={uploading || !fileToUpload}
                >
                    {uploading ? 'Uploading...' : 'Upload'}
                </Button>
            </Modal.Footer>
        </Modal>
    );
};