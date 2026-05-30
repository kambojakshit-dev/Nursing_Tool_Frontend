import { useEffect, useState } from "react";
import { useDeleteDocument, useGetCompletedDocumentList, useGetDocumentList, useGetDownloadPDFBuffer, useGetSignedUrl } from "../../hooks/User/User"
import CommonTable from "../../comman/DataTable";
import { useNavigate } from "react-router-dom";
import { DocumentListColumns, GetCompletedDocumentList } from "../../constant/Table";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import PDfViewPopUp from "../../components/PDFViewerPopup/PDFViewerPopup";

export const DownloadReport = () => {
    const deleteDocument = useDeleteDocument();
    const getDownloadPdfBugger = useGetSignedUrl();
    const [documentList, setDocumentList] = useState<any>();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pdfUrl, setPdfUrl] = useState('');
    const [showPdfviewPopup, setPdfViewPopup] = useState(false);
    const { data: getDocumentListHook, refetch: refetchDocumentList, isLoading } = useGetCompletedDocumentList("COMPLETE", page, limit);
    useEffect(() => {
        if (getDocumentListHook) {
            setDocumentList(getDocumentListHook?.data?.responseObject?.data)
        }
    }, [getDocumentListHook])
    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (newLimit: number, newPage: number) => {
        setLimit(newLimit);
        setPage(newPage);
    };
    const viewDocument = (row: any, type: string) => {
        setPdfUrl(row.url);
        setPdfViewPopup(true)
    }
    const onDownload = async (row: any) => {
          setPdfUrl(row.resultDocument.url);
          setPdfViewPopup(true)
    }
    const [showTooltipId, setShowTooltipId] = useState<any>(null);
    const [showResultDocumentTool, setShowResultDocumenTool] = useState<any>(null);
    const handleEyeClick = (event: any, row: any, index: number) => {
        event.preventDefault();
        event.stopPropagation();

        // Toggle popup for this row
        setShowTooltipId(index);
    };
    const handleResultEyeClick = (row: any) => {
        window.open(row?.resultDocument?.url, '_blank')
    }
    return (
        <>
            <div className="common_card">
                <div className="top_bar_flx mb_20">
                    <div className="top_bar_tittle">
                        <h2>Download Report</h2>
                        <p>View and download completed reports</p>
                    </div>
                    {/* <div className="top_right_flx">
                          <Button variant="secondary" size="sm" onClick={() => { setShowBulkUpload(true) }}>Bulk Upload</Button>
                          <Button variant="primary" size="sm" onClick={() => setAddUserModalOpen(true)}>Add User</Button>
  
                      </div> */}
                </div>



                <CommonTable
                    data={documentList}
                    columns={GetCompletedDocumentList(t, (row: any, type: string) => { viewDocument(row, type) }, (row: any) => { onDownload(row) }, showTooltipId,
                        handleEyeClick,
                        handleResultEyeClick,
                        setShowTooltipId)}
                    loading={isLoading}
                    totalRows={getDocumentListHook?.data?.responseObject?.pagination?.total}
                    onChangePage={handlePageChange}
                    onChangeRowsPerPage={handleRowsPerPageChange}
                />

            </div>
            {
                showPdfviewPopup && pdfUrl && (

                    <PDfViewPopUp visible={showPdfviewPopup} onClose={() => { setPdfViewPopup(false) }} pdfKey={pdfUrl} />
                )
            }
        </>
    )
}