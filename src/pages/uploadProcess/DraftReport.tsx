import { useEffect, useState } from "react";
import { useDeleteDocument, useDeleteParentDocumentById, useGetDocumentList } from "../../hooks/User/User"
import CommonTable from "../../comman/DataTable";
import { useNavigate } from "react-router-dom";
import { DocumentListColumns } from "../../constant/Table";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import PDfViewPopUp from "../../components/PDFViewerPopup/PDFViewerPopup";

export const DraftReport = () => {
    const deleteDocument = useDeleteParentDocumentById();
    const [deletingId,setDeletingId]=useState<string>('');
    const [documentList, setDocumentList] = useState<any>();
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
    const [pdfUrl,setPdfUrl]=useState('');
    const [showPdfviewPopup,setPdfViewPopup]=useState(false);
    const { data: getDocumentListHook, refetch: refetchDocumentList, isLoading } = useGetDocumentList("DRAFT", page, limit);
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
    const   viewDocument = (row: any, type: string) => {
      setPdfUrl(row.url);
      setPdfViewPopup(true)
    }
    const onDelete = async (row: any) => {
        try {
            setDeletingId(row?.documentId);
            await deleteDocument.mutateAsync(row?.documentId);
            toast.success("Draft deleted successfully.")
            setDeletingId('');
            refetchDocumentList()
        } catch (error: any) {
            setDeletingId('');
            toast.error("Something went wrong! Please try again later.")
        }
    }
    const execute = async (row: any) => {
        navigate(`/user/uploadProcess?d=${row?.documentId}`)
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
                        <h2>{t('menu.draftReport')}</h2>
                        <p>{t('draft.viewandprocesswithdraftreports')}</p>
                    </div>
                    {/* <div className="top_right_flx">
                        <Button variant="secondary" size="sm" onClick={() => { setShowBulkUpload(true) }}>Bulk Upload</Button>
                        <Button variant="primary" size="sm" onClick={() => setAddUserModalOpen(true)}>Add User</Button>

                    </div> */}
                </div>



                <CommonTable
                    data={documentList}
                    columns={DocumentListColumns(t, (row: any, type: string) => { viewDocument(row, type) },deletingId ,(row: any) => { onDelete(row) }, (row: any) => { execute(row) }, showTooltipId,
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

                    <PDfViewPopUp visible={showPdfviewPopup} onClose={()=>{setPdfViewPopup(false)}} pdfKey={pdfUrl}/>
                )
            }
        </>
    )
}