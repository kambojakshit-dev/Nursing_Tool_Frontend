import { Button } from "react-bootstrap";
import { useGetContactRequestList } from "../../hooks/User/User"
import CommonTable from "../../comman/DataTable";
import { ContactRequestTable } from "../../constant/Table";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { ContactDetailViewPopUp, type UserData } from "../../components/ContactDetailViewPopup/ContactDetailViewPopUp";

export const ContactList=()=>{
    const{ t}=useTranslation()
      const [page, setPage] = useState(1);
      const [showDetailPopup,setShowDetailPopup]=useState<boolean>(false);
      const [contactDataToSend,setContactDataToSend]=useState<UserData>()
        const [limit, setLimit] = useState(10);
    const {data:contactList,isLoading,}=useGetContactRequestList(page,limit);
      const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (newLimit: number, newPage: number) => {
        setLimit(newLimit);
        setPage(newPage);
    };
    const setDataToShow=(row:any)=>{
        setShowDetailPopup(true);
        const obj:UserData={
            username:row?.nurseName,
            subject:row?.subject,
            message:row?.message,
            email:row?.nurseEmail,
            submittedOn:row?.createdAt
        }
        setContactDataToSend(obj)
    }
    return (
        <>
            <div className="common_card pb-0">
                <div className="top_bar_flx mb_20">
                    <div className="top_bar_tittle">
                        <h2>Contact Requests</h2>
                        <p>View the contact requests</p>
                    </div>
                   
                </div>



                <CommonTable
                    data={contactList?.data?.responseObject?.data}
                    columns={ContactRequestTable(
                        t,
                        (row:any)=>{setDataToShow(row)}
                    )}
                    loading={isLoading}
                    totalRows={contactList?.data?.responseObject?.pagination?.total}
                    onChangePage={handlePageChange}
                    onChangeRowsPerPage={handleRowsPerPageChange}
                />

            </div>
            {
                contactDataToSend && (

                    <ContactDetailViewPopUp open={showDetailPopup} onClose={()=>{setShowDetailPopup(false)}} userData={contactDataToSend}/>
                )
                }
        </>
    )
}