import { useEffect, useState } from "react";
import { Badge, Button, ProgressBar, Row, Col, Form, Tab, Nav, Modal, Spinner } from "react-bootstrap";
import "./uploadProcess.scss";
import {

  FileReportIcon,
  UserIcon,
} from "../../assets/icons/Icons";

import { useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { UploadPDF } from "../../components/uploadPDF/UploadPDF";
import { useConfirmUpload, useDeleteDocument, useExtractDataFromDocument, useExtractText, useGenerateDocument, useGetDocumentDetailById, useGetDocumentList, useGetSignedUrl, useUploadDocument } from "../../hooks/User/User";
import { DocViewer } from "../../components/DocViewer/DocViewer";
import { toast } from "sonner";
import { CircularLoader } from "../../components/CircularLoader/CirularLoader";
import type { GenerateReportPayload } from "../../services/UserApi/UsetApi";
import { t } from "i18next";
import { useTranslation } from "react-i18next";
import { CheckCircle } from "lucide-react";

const pendingUploadDecisions = ["NO_MATCH", "PARTIAL_MATCH"];

const isPendingUploadDecision = (decision: string) =>
  pendingUploadDecisions.includes(decision);

const asArray = (value: any) => Array.isArray(value) ? value : value ? [value] : [];

const normalizePdfDocument = (document: any, index: number, parent: any = {}) => ({
  ...document,
  _id: document?._id || document?.subDocumentId || document?.documentId || document?.id,
  fileName: document?.fileName || document?.name || document?.originalName || parent?.fileName,
  url: document?.url || document?.fileUrl || document?.documentUrl || document?.sourceUrl || document?.s3Key || document?.key || parent?.url,
  sizeInKB: document?.sizeInKB || document?.sizeKb || document?.fileSizeInKB || document?.size || parent?.sizeInKB,
  localId: document?.localId || `${parent?.documentId || parent?._id || parent?.uploadId || "document"}-${document?.fileName || parent?.fileName || index}-${index}`,
});

const formatPdfSize = (sizeInKB: any) => {
  const size = Number(sizeInKB);
  return Number.isFinite(size) && size > 0 ? `${(size / 1024).toFixed(2)} MB` : "";
};

const getDocumentMatchKeys = (document: any) =>
  [document?._id, document?.url, document?.fileName].filter(Boolean);

const bindUploadResponse = (responseObject: any) => {
  const uploadedDocuments = asArray(responseObject).filter((item: any) =>
    (isPendingUploadDecision(item?.decision) ? item?.uploadId : item?.documentId || item?._id) &&
    (item?.fileName || item?.url || item?.uploadId || Array.isArray(item?.documents) || Array.isArray(item?.sourceDocuments))
  );

  return uploadedDocuments.reduce((acc: any[], item: any, index: number) => {
    const isPending = isPendingUploadDecision(item?.decision);
    const documentId = item?.documentId || item?._id;
    const parentId = isPending ? item?.uploadId : documentId;
    const existingParent = acc.find((parent: any) => parent.documentId === parentId);
    const childDocuments = asArray(item?.sourceDocuments || item?.documents);
    const nextDocuments = childDocuments.length
      ? childDocuments.map((document: any, childIndex: number) => normalizePdfDocument(document, childIndex, item))
      : [normalizePdfDocument(item, index, item)];

    if (existingParent) {
      existingParent.documents.push(...nextDocuments);
      return acc;
    }

    acc.push({
      docId: item?.docId,
      documentId: parentId,
      documents: nextDocuments,
      mrn: item?.mrn || item?.extractedSignals?.mrn || "",
      decision: item?.decision,
      isPendingUpload: isPending,
      status: isPending ? "Review Required" : "Draft",
    });

    return acc;
  }, []);
};

const bindExistingDocument = (item: any) => ({
  docId: item?.docid || item?.docId,
  documentId: item?._id || item?.documentId,
  documents: asArray(item?.sourceDocuments || item?.documents).map((document: any, index: number) =>
    normalizePdfDocument(document, index, item)
  ),
  mrn: item?.mrn,
  status: item?.status === "COMPLETE" ? "Completed" : "Draft",
});

const mergeUploadedPdfGroups = (currentList: any[], newList: any[]) => {
  const list = [...currentList];

  newList.forEach((newParent: any) => {
    const existingIndex = list.findIndex(
      (parent: any) => parent.documentId === newParent.documentId && !newParent.isPendingUpload
    );

    if (existingIndex >= 0) {
      const existingDocuments = list[existingIndex].documents || [];
      const nextDocuments = newParent.documents || [];
      const existingDocumentKeys = new Set(
        existingDocuments.flatMap((document: any) => getDocumentMatchKeys(document))
      );
      const uniqueNextDocuments = nextDocuments.filter(
        (document: any) => !getDocumentMatchKeys(document).some((key: any) => existingDocumentKeys.has(key))
      );
      list[existingIndex] = {
        ...list[existingIndex],
        ...newParent,
        mrn: newParent?.mrn || list[existingIndex]?.mrn || "",
        documents: [...existingDocuments, ...uniqueNextDocuments],
      };
      return;
    }

    list.push(newParent);
  });

  return list;
};



export const UploadProcess = () => {
  const extractText = useExtractText();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const uploadDocument = useUploadDocument();
  const confirmUpload = useConfirmUpload();
  const getSignedUrl = useGetSignedUrl();
  const [parentDocumentId, setParentDocumentId] = useState<string>('')
  const { data: getDocumentDetailById, isLoading } = useGetDocumentDetailById(parentDocumentId)
  const { refetch: refetchDocumentList } = useGetDocumentList("DRAFT", 1, 100, false);
  const deleteDocument = useDeleteDocument();
  const generateReport = useGenerateDocument();
  const [isReportGenerating, setIsReportGenerating] = useState<boolean>(false);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [uploadedPdfs, setUploadedPdfs] = useState<any>([]);
  const [activatePdfDetails, setActivatePdfDetails] = useState<any>();
  const [parentPdfActcive, setParentActivePdf] = useState<any>();
  const [isDeleting, setIsDeleting] = useState<boolean>(false);
  const [isFromDraft, setIsFromDraft] = useState<boolean>(false)
  const [isUploading, setIsUploading] = useState(false);
  const [isDraftProcessing, setIsDraftProcessing] = useState(false);
  const getActiveDocumentKey = (document: any) => document?.localId || document?._id;
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [activeReviewUpload, setActiveReviewUpload] = useState<any>();
  const [selectedMatchDocId, setSelectedMatchDocId] = useState<string>("");
  const [activePdfUrl, setActivePdfUrl] = useState<string>("");
  const [showReportCompleteModal, setShowReportCompleteModal] = useState(false);
  const [reportRedirectSeconds, setReportRedirectSeconds] = useState(5);
  const [reportProcessSummary, setReportProcessSummary] = useState<any>({ completed: 0, failed: 0 });
  const pendingReviewDocuments = uploadedPdfs.flatMap((parent: any) =>
    parent?.isPendingUpload ? parent.documents || [] : []
  );
  const hasPendingReviewDocuments = pendingReviewDocuments.length > 0;

  useEffect(() => {
    if (searchParams) {
      const parentDocumentId = searchParams.get('d');
      if (parentDocumentId) {

        setParentDocumentId(parentDocumentId)
        setIsFromDraft(true)
      }
    }
  }, [searchParams])

  useEffect(() => {
    if (getDocumentDetailById) {
      const data = getDocumentDetailById?.data?.responseObject;
      let completed = false;
      if (data?.resultDocument) {
        completed = true;
        // navigate('/user/download')
        setIsFinalReportGenerated(true);
        setFinalReportUrl(data?.resultDocument?.url)
      }
      let obj: any = [{
        docId: data?.docid,
        documentId: data?._id,
        documents: asArray(data?.sourceDocuments).map((document: any, index: number) =>
          normalizePdfDocument(document, index, data)
        ),
        mrn: data?.mrn,
        status: completed ? "Completed" : "Draft"
      }]
      // const pdfArray = data?.sourceDocuments?.map((element: any, index: any) => {
      //   return {
      //     name: element.fileName,
      //     size: 0,
      //     documentId: element._id,
      //     url: element.url,
      //     status: completed ? "Completed" : "Draft",
      //     uploadStatus: "Uploaded",
      //     extractedData: {},
      //   }
      // })
      setUploadedPdfs(obj)
      setParentDocumentId(data?._id)
      setActivatePdfDetails(obj[0]?.documents?.[0])
    }
  }, [getDocumentDetailById])

  const handleUploadFile = async (files: any) => {
    let data: any;
    try {
      setIsUploading(true);
      const uploadFormData = new FormData();

      files.forEach((file: any) => {
        uploadFormData.append("documents", file);
      });
      data = await uploadDocument.mutateAsync(uploadFormData)
      const uploadedDocuments = bindUploadResponse(data?.data?.responseObject);
      const latestDocumentList = await refetchDocumentList();
      const existingDocuments = latestDocumentList?.data?.data?.responseObject?.data?.map((item: any) =>
        bindExistingDocument(item)
      ) || [];

      // const newPdfs = files.map((file: any, index: number) => ({
      //   name: file.name,
      //   size: file.size,
      //   documentId: data?.data?.responseObject?.documents[index]._id,
      //   url: data?.data?.responseObject?.documents[index].url,
      //   status: "Draft",
      //   uploadStatus: "Uploaded",
      //   extractedData: {},
      // }));
      setUploadedPdfs((prev: any) =>
        mergeUploadedPdfGroups(mergeUploadedPdfGroups(prev, existingDocuments), uploadedDocuments)
      );
      setActivatePdfDetails(uploadedDocuments?.[0]?.documents?.[0])
      setParentActivePdf(uploadedDocuments?.[0]?.documentId)
      setShowApproveModal(false);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "Upload Failed!";
      toast.error(errorMessage)
    } finally {
      setIsUploading(false);
    }
  };
  const removePdf = async () => {
    if (!activatePdfDetails) {
      toast.error("Pdf is not available!")
      return;
    }
    try {
      setIsDeleting(true);
      await deleteDocument.mutateAsync(activatePdfDetails?._id)
      const data=uploadedPdfs.map((parent:any)=>{
        if(parent.documentId==parentPdfActcive){
          const updatedChildDocument=parent.documents.filter(
            (child:any)=>getActiveDocumentKey(child)!==getActiveDocumentKey(activatePdfDetails)
          );
          if(updatedChildDocument.length==0){
            return null;
          }
          return {
            ...parent,
            documents:updatedChildDocument
          }
        }
        return parent;
      }).filter(Boolean);
      if(data.length==0){
        navigate('/user/DraftTestCases')
      }
      setUploadedPdfs(data);
      // const leftList = uploadedPdfs.filter((data: any) => data.documentId != activatePdfDetails?.documentId);
      // console.log(uploadedPdfs)
      setActivatePdfDetails(data[0]?.documents?.[0])
      setIsDeleting(false)
      // setIsDeleting(false);

      // const encoded = encodeURIComponent(JSON.stringify(leftList));

      // setSearchParams({ r: encoded });
    } catch (error) {
      setIsDeleting(false);

      toast.error("Unable to delete the PDF!")
    }
  }

  const openReviewModal = (document: any = pendingReviewDocuments[0]) => {
    if (!document) {
      toast.error("No pending document available for review.")
      return;
    }
    setActiveReviewUpload(document);
    setSelectedMatchDocId(document?.possibleMatches?.[0]?.docId || "");
    setShowReviewModal(true);
  }

  const confirmPendingUpload = async (action: "MERGE" | "CREATE_NEW") => {
    if (!activeReviewUpload?.uploadId) {
      toast.error("Upload is not available for review.")
      return;
    }
    if (action === "MERGE" && !selectedMatchDocId) {
      toast.error("Please select a client to merge.")
      return;
    }

    try {
      const response = await confirmUpload.mutateAsync({
        uploadId: activeReviewUpload.uploadId,
        action,
        ...(action === "MERGE" ? { targetDocId: selectedMatchDocId } : {}),
      });
      const confirmedDocuments = bindUploadResponse(response?.data?.responseObject);
      const latestDocumentList = await refetchDocumentList();
      const existingDocuments = latestDocumentList?.data?.data?.responseObject?.data?.map((item: any) =>
        bindExistingDocument(item)
      ) || [];
      setUploadedPdfs((prev: any) => {
        const withoutPendingDocument = prev
          .map((parent: any) => {
            if (parent.documentId !== activeReviewUpload.uploadId) return parent;
            const documents = parent.documents.filter(
              (document: any) => getActiveDocumentKey(document) !== getActiveDocumentKey(activeReviewUpload)
            );
            return documents.length ? { ...parent, documents } : null;
          })
          .filter(Boolean);

        return mergeUploadedPdfGroups(
          mergeUploadedPdfGroups(withoutPendingDocument, existingDocuments),
          confirmedDocuments
        );
      });
      setShowReviewModal(false);
      setActiveReviewUpload(undefined);
      setSelectedMatchDocId("");
      toast.success("Upload decision confirmed.")
    } catch (error: any) {
      toast.error(error?.response?.data?.message || "Unable to confirm upload decision.")
    }
  }
  
  const [processingDocumentId, setProcessingDocumentId] = useState<string>('');
  const [processingText, setProcessingText] = useState<string>('');
  const [isFinalReportGenerated, setIsFinalReportGenerated] = useState<boolean>(false);
  const [finalReportUrl, setFinalReportUrl] = useState<string>('');
  const [isReportGenerationFailed, setIsReportGenerationFailed] = useState<boolean>(false)
  const [isAllDone,setIsAllDone]=useState<any>(false)
  const extractTextInLoop = async () => {
    if (uploadedPdfs.length == 0) {
      toast.error("Please select the pdf to upload")
      return;
    }
    if (hasPendingReviewDocuments) {
      openReviewModal(isPendingUploadDecision(activatePdfDetails?.decision) ? activatePdfDetails : pendingReviewDocuments[0])
      return;
    }
    let filesList=uploadedPdfs.filter((x:any)=>x.status!='Completed' && !x.isPendingUpload)
    let completedCount = 0;
    let failedCount = 0;
    try {
      for (let item of filesList) {
        setUploadedPdfs((prev: any) =>
          prev.map((pdf: any) =>
            pdf.documentId === item.documentId
              ? { ...pdf, status: "extracting" }
              : pdf
            )
        );
        let index=0;
        setProcessingDocumentId(item?.documentId)
        const extractableDocuments = item.documents.filter((childITem: any) => childITem?._id);
        for(let childITem of extractableDocuments){
          const requestObject = {
            documentId: item.documentId,
            subDocumentId: childITem?._id
          }

          updateChildTextExtractionStatus(item.documentId, childITem, "extracting");
          await extractText.mutateAsync(requestObject);
          updateChildTextExtractionStatus(item.documentId, childITem, "extracted");
          if(index+1==extractableDocuments.length){
           const isReportGenerated = await generateReportFunc(item.documentId)
           if (isReportGenerated) {
            completedCount += 1;
           } else {
            failedCount += 1;
           }
          }
            index+=1;
        }
        // setUploadedPdfs((prev: any) =>
        //   prev.map((pdf: any) =>
        //     pdf.documentId === item.documentId
        //       ? { ...pdf, status: "Completed" }
        //       : pdf
        //   )
        // );
      }
      setReportProcessSummary({ completed: completedCount, failed: failedCount });
      setShowReportCompleteModal(true);
      setReportRedirectSeconds(5);
      toast.success("Report processing completed.")
      setProcessingDocumentId('')
      setIsReportGenerating(false)
    } catch (error: any) {
      setIsFinalReportGenerated(false);
      setIsReportGenerationFailed(true)
      setIsReportGenerating(false)
      setProcessingDocumentId('')
      toast.error("Something went Wrong!")
    }
  }
  const updateStatus = (documentId: string, newStatus: string) => {
  setUploadedPdfs((prev: any[]) =>
    prev.map((parent) => {
      if (parent.documentId === documentId) {
        return {
          ...parent,
          status: newStatus
        };
      }
      return parent;
    })
  );
};
  const updateChildTextExtractionStatus = (documentId: string, childDocument: any, status: "extracting" | "extracted") => {
    setUploadedPdfs((prev: any[]) =>
      prev.map((parent) => {
        if (parent.documentId !== documentId) return parent;

        return {
          ...parent,
          documents: parent.documents.map((document: any) =>
            getActiveDocumentKey(document) === getActiveDocumentKey(childDocument)
              ? { ...document, textExtractionStatus: status }
              : document
          )
        };
      })
    );
  };
  const generateReportFunc = async (parentId:any) => {
    setIsReportGenerationFailed(false)
    setIsReportGenerating(true);
    const subDocumentIds = uploadedPdfs?.find((x:any)=>x.documentId==parentId)?.documents
      .map((x: any) => x._id)
      .filter(Boolean)
    const requestObject: GenerateReportPayload = {
      documentId: parentId,
      subDocumentIds
    }
    for (let attempt = 1; attempt <= 2; attempt += 1) {
      try {
        updateStatus(parentId,'generating-report')
        await generateReport.mutateAsync(requestObject);
        updateStatus(parentId,'Completed')
        return true;
      } catch (error) {
        if (attempt === 2) {
          updateStatus(parentId,'Failed')
          return false;
        }
        toast.warning("Report generation did not complete. Retrying once...")
      }
    }
    return false;
  }
  const showReport = () => {
    window.open(finalReportUrl, '_blank')
  }
  useEffect(() => {
  }, [activatePdfDetails, uploadedPdfs])
  useEffect(() => {
    const loadPdfUrl = async () => {
      const pdfKeyOrUrl = activatePdfDetails?.url;
      if (!pdfKeyOrUrl) {
        setActivePdfUrl("");
        return;
      }
      if (/^https?:\/\//i.test(pdfKeyOrUrl)) {
        setActivePdfUrl(pdfKeyOrUrl);
        return;
      }
      try {
        const data = await getSignedUrl.mutateAsync({ s3Key: pdfKeyOrUrl });
        setActivePdfUrl(data?.data?.responseObject?.url || "");
      } catch (error) {
        setActivePdfUrl("");
        toast.error("Unable to load PDF preview.")
      }
    }

    loadPdfUrl()
  }, [activatePdfDetails])
  useEffect(() => {
    if (!showReportCompleteModal) return;

    if (reportRedirectSeconds <= 0) {
      navigate('/user/download')
      return;
    }

    const timer = setTimeout(() => {
      setReportRedirectSeconds((prev: number) => prev - 1)
    }, 1000);

    return () => clearTimeout(timer);
  }, [showReportCompleteModal, reportRedirectSeconds, navigate])
  return (
    <>
      <div className="">
        <div className="common_card rounded-3">
          <div className="top_bar_flx mb-0">
            <div className="top_bar_tittle">
              <h3>{t('uploadprocess.headingText')}</h3>
              <p style={{ fontSize: '14px' }}>
                {uploadedPdfs.length} {t('uploadprocess.pdfuploaded')} •{" "}
              </p>
            </div>
            {
              !processingDocumentId && !isReportGenerating && !isFinalReportGenerated && !isReportGenerationFailed && (
                <>

                  {
                    !isFromDraft && !isFinalReportGenerated && (

                      <div className="top_right_flx">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => setShowApproveModal(true)}
                        >
                          {t('uploadprocess.uploadpdf')}
                        </Button>
                      </div>
                    )
                  }

                  {
                    isFromDraft && (
                      <div className="top_right_fix">
                        <Button
                          variant="danger"
                          size="sm"
                          onClick={() => { navigate('/user/DraftTestCases') }}
                        >
                          {t('cancel.cancel')}
                        </Button>
                      </div>
                    )
                  }
                </>
              )
            }
          </div>

        </div>

        <div className="upload_process_flex mt_20">
          {/* LEFT SIDE */}
          <div className="upload_process_left">
            <div className="upload_process_left_head">
              <h3>{t('uploadprocess.uploadedpdf')}</h3>
              <p>{uploadedPdfs.length} {t('uploadprocess.fileinqueue')}</p>
            </div>

            <ul className="upload_process_list">
              {
                isLoading && (
                  <div className="d-flex justify-content-center">
                    PDF loading...
                  </div>
                )
              }
              {uploadedPdfs.map((pdf: any, index: number) => (
                <li key={index}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: '10px' }}>
                    <div style={{lineHeight:'1.3'}}>
                      <div>
                        <span>MRN-{pdf.mrn}</span>
                      </div>
                      <div>
                        <span style={{fontSize:'12px'}}>Number of Documents: {pdf.documents.length}</span>
                      </div>
                    </div>
                    <div>
                      <div>
                        <Badge
                          pill
                          bg={
                            pdf?.status === "Draft"
                              ? "secondary"
                              : pdf?.status === "extracting" || pdf?.status=='generating-report'
                                ? "warning"
                                : pdf?.status === "Completed"
                                  ? "success"
                                  : pdf?.status === "Review Required"
                                    ? "warning"
                                  : "danger"
                          }
                        >
                          {pdf.status === "Completed"
                            ? "Completed"
                            : pdf?.status === 'extracting' ? 'Extracting Data...'
                              : pdf.status === "Draft"
                                ? "Draft":pdf.status=='generating-report'?"Generating Report..."
                                : pdf.status === "Review Required" ? "Review Required"
                                : "Failed"}
                        </Badge>

                      </div>
                    </div>
                  </div>
                  {
                    pdf.documents.map((el: any, index2: number) => {
                      return (
                          <li
                            key={getActiveDocumentKey(el) || index2}
                            className={`upload_process_list_items ${getActiveDocumentKey(el) == getActiveDocumentKey(activatePdfDetails) ? 'active' : ""}`}
                            onClick={() => { setActivatePdfDetails(el); setParentActivePdf(pdf.documentId) }}
                          >
                            <div className="upload_process_card_header">
                              <div className="upload_process_card_contnt">
                                <div className="upload_process_card_icon">
                                  <FileReportIcon />
                                </div>
                                <div className="upload_process_card_txt">
                                  <h3>{el.fileName}</h3>
                                  <p>{formatPdfSize(el.sizeInKB)}</p>
                                </div>
                              </div>
                              {el?.textExtractionStatus === "extracting" && (
                                <span className="text_extracting_loader" title="Extracting text">
                                  <Spinner animation="border" size="sm" />
                                </span>
                              )}
                              {el?.textExtractionStatus === "extracted" && (
                                <span className="text_extracted_tick" title="Text extracted">
                                  <CheckCircle size={18} />
                                </span>
                              )}

                            </div>
                          </li>
                      )
                    })
                  }

                </li>


              ))}
            </ul>
          </div>

          {/* RIGHT SIDE */}
          <div className="upload_process_right">
            <div className="upload_process_right_header">
              <div className="upload_process_right_header_contnt">
                <div className="upload_process_right_header_contnt_icon">
                  <FileReportIcon />
                </div>
                <div className="upload_process_right_header_contnt_txt">
                  <h3>{activatePdfDetails?.fileName || t('uploadprocess.nofileselected')}</h3>
                  <p>
                    {activatePdfDetails
                      ? formatPdfSize(activatePdfDetails.sizeInKB)
                      : ""}
                  </p>
                </div>
              </div>
              <div>

              </div>
            </div>

            <div className="upload_process_right_body">


              <div className="upload_process_tabs">

                {/* <div className="tabs_header">
                  <Button
                    variant={activeTab === "source" ? "primary" : "light"}
                    size="sm"
                    onClick={() => setActiveTab("source")}
                  >
                    Source Document
                  </Button>

                  <Button
                    variant={activeTab === "report" ? "primary" : "light"}
                    size="sm"
                    disabled={!activatePdfDetails?.reportedUrl}
                    onClick={() => setActiveTab("report")}
                  >
                    Report
                  </Button>
                </div> */}

                {/* <div className="upload_process_right_body">
                  {activeTab === "source" && (
                    <DocViewer src={activatePdfDetails?.url} height="100%" />
                  )}

                  {activeTab === "report" && activatePdfDetails?.reportedUrl && (
                    <DocViewer src={activatePdfDetails?.reportedUrl} height="100%" />
                  )}
                </div> */}

                <Tab.Container id="left-tabs-example" defaultActiveKey="source_document_tab">
                  <Nav variant="pills" className="outline_tab">
                    <Nav.Item>
                      <Nav.Link className="pt-0" eventKey="source_document_tab">{t('uploadprocess.sourcedocument')}</Nav.Link>
                    </Nav.Item>
                    {/* <Nav.Item>
                      <Nav.Link className="pt-0" eventKey="report_tab">{t('uploadprocess.report')}</Nav.Link>
                    </Nav.Item> */}
                  </Nav>
                  <Tab.Content className="common_card_shadow_body px-0">
                    <Tab.Pane eventKey="source_document_tab">
                      {
                        activePdfUrl && (

                          <DocViewer src={activePdfUrl} height="calc(100dvh - 400px)" />
                        )
                      }
                    </Tab.Pane>
                    <Tab.Pane eventKey="report_tab">
                      {
                        finalReportUrl && (
                          <DocViewer src={finalReportUrl} height="calc(100dvh - 400px)" />
                        )
                      }
                    </Tab.Pane>
                  </Tab.Content>
                </Tab.Container>

              </div>
            </div>

            {
              true && (
                <div className="upload_process_right_footer">
                  {
                    !processingDocumentId && !isReportGenerating && !isFinalReportGenerated && !isReportGenerationFailed && (

                      <div>
                        <Button type="button" variant="danger" size="sm" onClick={() => { removePdf() }}>
                          {
                            isDeleting ? (
                              <CircularLoader size={20} color="white" />
                            ) : (
                              <div>{t('uploadprocess.removepdf')}</div>
                            )
                          }
                        </Button>
                      </div>
                    )
                  }

                  <div className={`skip_save_flex ${!processingDocumentId && !isReportGenerating && !isFinalReportGenerated ? '' : 'w-100'}`}>
                    {/* {
                      processingDocumentId && !isFinalReportGenerated && (
                        <Button type="button" variant="primary" className="w-100" size="sm">{processingText}</Button>
                      )
                    }
                    {
                      isReportGenerating && !isFinalReportGenerated && (
                        <Button type="button" variant="primary" className="w-100" size="sm">Generating final report....</Button>
                      )
                    } */}
                    {
                      isReportGenerationFailed && (
                        <Button type="button" variant="danger" className="w-100" size="sm" onClick={() => { extractTextInLoop() }}>{t('uploadprocess.retry')}</Button>
                      )
                    }
                   
                    {/* {
                      isFinalReportGenerated && (
                        <Button type="button" variant="success" className="w-100" size="sm" onClick={() => { showReport() }}>{t('uploadprocess.reportgenerated')}</Button>
                      )
                    } */}
                    {
                      !processingDocumentId && !isReportGenerating && !isFinalReportGenerated && !isReportGenerationFailed && (

                        <Button type="button"
                          onClick={() => { hasPendingReviewDocuments ? openReviewModal(isPendingUploadDecision(activatePdfDetails?.decision) ? activatePdfDetails : pendingReviewDocuments[0]) : extractTextInLoop() }}
                          variant="primary"
                          size="sm"
                          disabled={isReportGenerating}
                        >
                          {hasPendingReviewDocuments ? "Review and Merge" : t('uploadprocess.saveandgeneratereport')}
                        </Button>
                      )
                    }
                  </div>
                </div>
              )
            }
          </div>
        </div>
      </div>

      <Modal
        show={showReviewModal}
        onHide={confirmUpload.isPending ? undefined : () => setShowReviewModal(false)}
        centered
        className="common_modal"
        backdrop={confirmUpload.isPending ? "static" : true}
        keyboard={!confirmUpload.isPending}
      >
        <Modal.Header closeButton={!confirmUpload.isPending}>
          <Modal.Title><h2>Review and Merge</h2></Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="top_bar_tittle">
            <h3>{activeReviewUpload?.fileName}</h3>
            <p style={{ fontSize: '14px' }}>{activeReviewUpload?.reason || activeReviewUpload?.decision}</p>
          </div>

          {
            activeReviewUpload?.extractedSignals && (
              <div className="mt-3">
                <p className="mb-1">Patient: {activeReviewUpload?.extractedSignals?.patientName || "-"}</p>
                <p className="mb-1">DOB: {activeReviewUpload?.extractedSignals?.dob || "-"}</p>
                <p className="mb-1">Facility: {activeReviewUpload?.extractedSignals?.facility || "-"}</p>
              </div>
            )
          }

          <div className="mt-3">
            {
              activeReviewUpload?.possibleMatches?.length > 0 ? (
                activeReviewUpload.possibleMatches.map((match: any) => (
                  <div key={match.docId} className="file-item">
                    <Form.Check
                      type="radio"
                      name="possibleMatch"
                      checked={selectedMatchDocId === match.docId}
                      onChange={() => setSelectedMatchDocId(match.docId)}
                      label={`${match.patientName || "-"}${match.dob ? ` • ${match.dob}` : ""}${match.mrn ? ` • MRN-${match.mrn}` : ""}`}
                    />
                  </div>
                ))
              ) : (
                <p className="mb-0">No matched clients found. Create a new case for this upload.</p>
              )
            }
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="outline-secondary"
            onClick={() => setShowReviewModal(false)}
            disabled={confirmUpload.isPending}
          >
            Cancel
          </Button>
          {
            activeReviewUpload?.possibleMatches?.length > 0 && (
              <Button
                variant="primary"
                onClick={() => confirmPendingUpload("MERGE")}
                disabled={!selectedMatchDocId || confirmUpload.isPending}
              >
                {confirmUpload.isPending ? <CircularLoader size={20} color="white" /> : "Merge"}
              </Button>
            )
          }
          <Button
            variant="primary"
            onClick={() => confirmPendingUpload("CREATE_NEW")}
            disabled={confirmUpload.isPending}
          >
            {confirmUpload.isPending ? <CircularLoader size={20} color="white" /> : "Create New Case"}
          </Button>
        </Modal.Footer>
      </Modal>

      <Modal
        show={showReportCompleteModal}
        centered
        className="common_modal"
        backdrop="static"
        keyboard={false}
      >
        <Modal.Header>
          <Modal.Title><h2>Report Processing Complete</h2></Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="top_bar_tittle">
            <h3>Your report has finished processing.</h3>
            <p style={{ fontSize: '14px' }}>
              You will be redirected on Download Reports section in {reportRedirectSeconds} seconds.
            </p>
            {
              reportProcessSummary?.failed > 0 && (
                <p style={{ fontSize: '14px' }}>
                  {reportProcessSummary.failed} report could not be generated after an automatic retry and has been marked as Failed for follow-up.
                </p>
              )
            }
          </div>
        </Modal.Body>
        <Modal.Footer>
          <Button
            variant="primary"
            onClick={() => navigate('/user/download')}
          >
            Go to Download Reports
          </Button>
        </Modal.Footer>
      </Modal>

      <UploadPDF
        show={showApproveModal}
        onClose={() => setShowApproveModal(false)}
        onUpload={handleUploadFile}
        isUploading={isUploading}
      />
    </>
  );
};
