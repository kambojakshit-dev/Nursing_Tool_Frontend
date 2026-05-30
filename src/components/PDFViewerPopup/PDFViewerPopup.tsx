import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { useEffect, useState } from "react";
import type { CreateNurseProps, UpdateNurseProps } from "../../services/UserApi/UsetApi";
import { useCreateNurse, useGetSignedUrl, useGetUserRoleList, useUpdateNurse } from "../../hooks/User/User";
import { toast, Toaster } from "sonner";
import { CircularLoader } from "../CircularLoader/CirularLoader";
import { DocViewer } from "../DocViewer/DocViewer";
export type AddUserModalProps = {
  visible: boolean;
  onClose: () => void;
  onSuccess?: () => void | Promise<void>;
  pdfKey:string
};

const PDfViewPopUp = ({ visible, onClose,pdfKey }: AddUserModalProps) => {
    const getSignedUrl=useGetSignedUrl();
    const [pdfUrl,setPdfUrl]=useState('');
    const [loading,setLoading]=useState(false)
    useEffect(()=>{
        if(pdfKey){
            getUrl(pdfKey)
        }
    },[pdfKey])
    const getUrl=async(pdfKey:string)=>{
        const payload={
            s3Key:pdfKey
        }
        try{    
            setLoading(true)
            const data=await getSignedUrl.mutateAsync(payload)
            setLoading(false)
            setPdfUrl(data.data.responseObject.url)
        }catch(error){
            setLoading(false)
            toast.error("Soemthing went wrong!")
        }

    }
  return (
    <Modal centered show={visible} onHide={onClose} style={{zIndex:'99999999'}} className="common_modal pdfViewePoup">
      <Modal.Header closeButton>
        <Modal.Title><h2>View Document</h2></Modal.Title>
      </Modal.Header>

      <Modal.Body style={{height:'500px'}}>
        {
            loading && (
                <>
                    <div className="d-flex justify-content-center">
                        Loading Document...
                    </div>
                </>
            )
        }
        {
            !loading && (
                <>
                <DocViewer src={pdfUrl} height="100%" />
                
                </>
            )
        }
      </Modal.Body>

      <Modal.Footer className="pt-3">
        <Button variant="secondary" onClick={()=>{onClose()}}  >
          Close
        </Button>
        
      </Modal.Footer>
    </Modal>
  );
};

export default PDfViewPopUp;