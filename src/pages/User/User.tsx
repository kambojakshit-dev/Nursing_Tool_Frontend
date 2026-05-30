import { useTranslation } from "react-i18next";
import CommonTable from "../../comman/DataTable"
import { useNavigate } from "react-router-dom";
import { AdminUserRoleList } from "../../constant/Table";
import AddUserModal from "../../components/adduser/AddUser";
import { useRef, useState } from "react";
import './User.scss'
import { Button } from "react-bootstrap";
import { useDeleteUser, useGetUserList, useUpdateNurseStatus } from "../../hooks/User/User";
import type { UpdateNurseStatusProps } from "../../services/UserApi/UsetApi";
import { LoaderText } from "../../components/LoaderText/LoaderText";
import { toast } from "sonner";
import { BulkUpload } from "../../components/bulk-upload/BulkUpload";
import { DeleteConfirmationModal } from "../../components/deleteUser/DeleteUser";
export const User = () => {
    const { t } = useTranslation();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const navigate = useNavigate();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(10);
     const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [userToDelete, setUserToDelete] = useState<any>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const deleteUserMutation = useDeleteUser();
    const [showBulkUpload,setShowBulkUpload]=useState(false)
    const { data: userList, refetch: refetchUserList, isLoading } = useGetUserList(page, limit);
    const updateNurseStatus = useUpdateNurseStatus();
    const [addUserModalOpen, setAddUserModalOpen] = useState(false);
    const [dataToEdit, setDataToEdit] = useState<any>();
    const handlePageChange = (newPage: number) => {
        setPage(newPage);
    };

    const handleRowsPerPageChange = (newLimit: number, newPage: number) => {
        setLimit(newLimit);
        setPage(newPage);
    };
    const onStatusChange = async (row: any) => {
        try {
            const requestObject: UpdateNurseStatusProps = {
                isActive: row?.status == 'active' ? false : true,
                userId: row?.id
            }
            await updateNurseStatus.mutateAsync(requestObject)
            refetchUserList()
        } catch (error) {

        }
    }
    const onEdit = (row: any) => {
        setAddUserModalOpen(true)
        setDataToEdit(row)
    }
    const onDelete=(row:any)=>{
        handleDeleteClick(row)
    }
      const handleDeleteClick = (user: any) => {
    setUserToDelete(user);
    setShowDeleteModal(true);
  };
    const handleDeleteConfirm = async () => {
    if (!userToDelete) return;
    
    setIsDeleting(true);
    try {
        const requestObject={
            userId:userToDelete?.id
        }
      await deleteUserMutation.mutateAsync(requestObject);
      toast.success("User deleted successfully");
      setShowDeleteModal(false);
      refetchUserList()
      // Optionally refetch user list here
    } catch (error) {
      toast.error("Failed to delete user");
    } finally {
      setIsDeleting(false);
      setUserToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setShowDeleteModal(false);
    setUserToDelete(null);
  };

    return (
        <>
            <div className="common_card">
                <div className="top_bar_flx mb_20">
                    <div className="top_bar_tittle">
                        <h2>User Management</h2>
                        <p>Create, view and manage platform users</p>
                    </div>
                    <div className="top_right_flx">
                        {/* <Button variant="secondary" size="sm">Export CSV</Button> */}
                        <Button variant="secondary" size="sm" onClick={()=>{setShowBulkUpload(true)}}>Bulk Upload</Button>
                        <Button variant="primary" size="sm" onClick={() => setAddUserModalOpen(true)}>Add User</Button>
                         
                    </div>
                </div>



                <CommonTable
                    data={userList?.responseObject?.data?.filter((data: any) => data.userType != 'admin')}
                    columns={AdminUserRoleList(
                        (row: any) => navigate(`/admin/user/details/${row.id}`),
                        (row: any) => onEdit(row),
                        t,
                        onStatusChange,
                        (row:any)=>onDelete(row)
                    )}
                    loading={isLoading}
                    totalRows={userList?.responseObject?.pagination?.total}
                    onChangePage={handlePageChange}
                    onChangeRowsPerPage={handleRowsPerPageChange}
                />

            </div>
            <AddUserModal
                visible={addUserModalOpen}
                onClose={() => setAddUserModalOpen(false)}
                onSuccess={() => { }}
                dataToEdit={dataToEdit}
                refetchUserList={() => refetchUserList()}
            />
            <BulkUpload
                open={showBulkUpload}
                onClose={()=>{setShowBulkUpload(false)}}
            />
             <DeleteConfirmationModal
        show={showDeleteModal}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        isLoading={isDeleting}
        userName={userToDelete?.name}
        userEmail={userToDelete?.email}
        message="Are you sure you want to delete this user?"
      />
        </>
    )
}