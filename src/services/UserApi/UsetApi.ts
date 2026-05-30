import type { Axios, AxiosResponse } from "axios"
import { Authentication_Url, Contact_Us, Dashboard_Url, Document_Process_Url, Faq_url, User_Url } from "../ApiEndPoints"
import { instance } from "../Axios"

export interface LoginProps{
    email:string,
    password:string,
    userType:string
}
export const login=async({email,password,userType}:LoginProps)=>{
    const requestBody={
        email:email,
        password:password,
        userType:userType
    }
   const response:AxiosResponse<any> =await instance.post(Authentication_Url.LOGIN,requestBody);
   return response;
}
export interface CreateNurseProps{
    firstName:string,
    lastName:string,
    email:string,
    password:string,
    roleId:string
}
export const createNurse=async({firstName,lastName,email,password,roleId}:CreateNurseProps)=>{
    const requestObject={
        firstName:firstName,
        lastName:lastName,
        email:email,
        password:password,
        roleId:roleId
    }
    const response:AxiosResponse<any>=await instance.post(Authentication_Url.CREATE_NURSE,requestObject);
    return response;   
}
export const getUserList = async (page: number, limit: number) => {
  const response: AxiosResponse<any> = await instance.get(
    User_Url.GET_USER_LIST,
    {
      params: {
        userType: "nurse",
        page,
        limit,
      },
    }
  );

  return response.data; // return data only (best practice)
};

export const getUserRoleList=async()=>{
     const response:AxiosResponse<any>=await instance.get(User_Url.GET_ROLE_LIST);
    return response;
}
export interface UpdateNurseProps{
    firstName:string,
    lastName:string,
    userId:string,
    profilePic?:string
}
export const updateNurse=async({firstName,lastName,userId,profilePic}:UpdateNurseProps)=>{
  
    const formData = new FormData();
    formData.append("userId", userId);
formData.append("firstName", firstName);
formData.append("lastName", lastName);

if (profilePic) {
  formData.append("profilePic", profilePic); // File object
}
     const response:AxiosResponse<any>=await instance.patch(Authentication_Url.UPDATE_NURSE,formData);
    return response;   
}
export interface UpdateNurseStatusProps{
    isActive:boolean,
    userId:string
}
export const updateNurseStatus=async({isActive,userId}:UpdateNurseStatusProps)=>{
    const requestObject={
        userId:userId,
        isActive:isActive
    }
     const response:AxiosResponse<any>=await instance.patch(User_Url.UPDATE_USER_STATUS,requestObject);
    return response;   
}
export const getUserProfileDetails=async()=>{
     const response:AxiosResponse<any>=await instance.get(User_Url.GET_USER_DETAILS);
    return response;
}
export const getUserProfileDetailsById=async(id?:string)=>{
        const response:AxiosResponse<any>=await instance.get(User_Url.GET_USER_DETAILS+(id?`?id=${id}`:""));
    return response;
}
export interface UpdateUserPasswordProps{
    newPassword:string,
    oldPassword:string
    userId:string
}
export const updateUserPassword=async({newPassword,userId,oldPassword}:UpdateUserPasswordProps)=>{
    const requestObject={
        newPassword:newPassword,
        oldPassword:oldPassword,
        userId:userId
    }
     const response:AxiosResponse<any>=await instance.patch(User_Url.USER_PASSWORD_UPDATE,requestObject);
    return response;
}
export interface SendOTPProps{
    email:string,
    userType:string
}
export const sendOTP=async({email,userType}:SendOTPProps)=>{
    const requestObject:SendOTPProps={
        email:email,
        userType:userType
    }
    const response:AxiosResponse<any>=await instance.post(User_Url.SEND_OTP,requestObject);
    return response;
}
export interface VerifyOTPProps{
    email:string,
    otp:string,
    userType:string
}
export const verifyOTP=async({email,otp,userType}:VerifyOTPProps)=>{
    const requestObject:VerifyOTPProps={
        email:email,
        otp:otp,
        userType:userType
    }
    const response:AxiosResponse<any>=await instance.post(User_Url.VERIFY_OTP,requestObject);
    return response;
}
export interface UpdatePasswordByEmailProps{
    email:string,
    newPassword:string,
    userType:string
}
export const updatePasswordByEmail=async({email,newPassword,userType}:UpdatePasswordByEmailProps)=>{
    const requestObject:UpdatePasswordByEmailProps={
        email:email,
        newPassword:newPassword,
        userType:userType
    }
    const response:AxiosResponse<any>=await instance.post(User_Url.UPDATE_PASSWORD_BY_EMAIL,requestObject);
    return response
}
export const getDashboardCount=async()=>{
    const response:AxiosResponse<any>=await instance.get(Dashboard_Url.GET_DASHBOARD_COUNT);
    return response;
}
export const getNurseDashboardCount=async()=>{
    const response:AxiosResponse<any>=await instance.get(Dashboard_Url.GET_NURSE_DASHBOARD_COUNT);
    return response;
}
export interface BulkUploadNurseProps{
    file:any;
}
export const bulkUploadNurse=async(excelFile:any)=>{
    const formData=new FormData();
    formData.append('file',excelFile);
    const response:AxiosResponse<any>=await instance.post(User_Url.BULK_UPLOAD_NURSES,formData);
    return response;
}
export interface DeleteNurseProps{
    userId:string
}
export const deleteNurse=async(requestObject:DeleteNurseProps)=>{
    const response:AxiosResponse<any>=await instance.patch(User_Url.DELETE_NURSE,requestObject);
    return response;
}
export interface UploadDocumentProps{
    documents:any
}
export const uploadDocoment=async(requestObjetc:any)=>{
    const response:AxiosResponse<any>=await instance.post(Document_Process_Url.UPLOAD_DOCUMENT,requestObjetc)
    return response;
}
export interface GenerateReportPayload{
    documentId:string,
    subDocumentIds:[]
}
export interface ConfirmUploadPayload{
    uploadId:string,
    action:"MERGE" | "CREATE_NEW",
    targetDocId?:string
}
export const generateReport=async(payload:GenerateReportPayload)=>{
    const response:AxiosResponse<any>=await instance.post(Document_Process_Url.GENERATE_REPORT,payload);
    return response
}
export const confirmUpload=async(payload:ConfirmUploadPayload)=>{
    const response:AxiosResponse<any>=await instance.post(Document_Process_Url.CONFIRM_UPLOAD,payload);
    return response;
}
export const extractDataForDocument=async(documentId:string)=>{
    const response:AxiosResponse<any>=await instance.post(Document_Process_Url.EXTRACT_DATA_FOR_DOCUMENT+"/"+documentId+'/extract-summary',{});
    return response;
}
export type DocumentStatus="DRAFT" | "COMPLETE";
export const getDocumentList=async(status: DocumentStatus,page:number,limit:any)=>{
    const response:AxiosResponse<any>=await instance.get(Document_Process_Url.GET_DOCUMENT_LIST+`?status=${status}&page=${page}&limit=${limit}`);
    return response;
}
export const getCompletedDocumentList=async(status:DocumentStatus,page:number,limit:number)=>{
    const response:AxiosResponse<any>=await instance.get(Document_Process_Url.GET_COMPLETED_DOCUMENT_LIST+`$status=${status}&page=${page}&limit=${limit}`);
    return response;
}
export const deleteDocument=async(documentId:string)=>{
    const response:AxiosResponse<any>=await instance.delete(Document_Process_Url.DELETE_DOCUMENT+`${documentId}`);
    return response;
}

export interface FaqCreateProps{
    faq:string,
    answer:string
}
export const createFAQ=async(requestObject:FaqCreateProps)=>{
    const respone:AxiosResponse<any>=await instance.post(Faq_url.FAQ_CREATE,requestObject);
    return respone;
}
export const getFAQlist=async()=>{
    const response:AxiosResponse<any>=await instance.get(Faq_url.FAQ_LIST);
    return response;
}
export interface FAQUpdateProps{
    faqId:string,
    faq:string,
    answer:string
}
export const updateFAQ=async(requestObject:FAQUpdateProps)=>{
    const response:AxiosResponse<any>=await instance.put(Faq_url.FAQ_UPDATE,requestObject);
    return response;
}
export const deleteFAQ=async(id:string)=>{
    const response:AxiosResponse<any>=await instance.delete(Faq_url.FAQ_DELETE+id);
    return response;
}
export interface SendContactRequestProps{
    subject:string,
    message:string
}
export const sendContactRequest=async(requestObject:SendContactRequestProps)=>{
    const response:AxiosResponse<any>=await instance.post(Contact_Us.CREATE_CONTACT,requestObject);
    return response;
}
export const getContactRequestList=async(page:number,limit:number)=>{
    const response:AxiosResponse<any>=await instance.get(Contact_Us.GET_CONTACT_REQUEST+`?page=${page}&limit=${limit}`);
    return response;
}
export const getAdminLogs=async(page:number,limit:number,search:string,fromDate:string,toDate:string,status:string)=>{
    let url=`${Document_Process_Url.GET_LOGS}?startDate=${fromDate}&endDate=${toDate}&page=${page}&limit=${limit}`;
    if(search){
        url=url+'&search='+search
    }
    if(status){
        url=url+'&status='+status
    }
    const response:AxiosResponse<any>=await instance.get(url);
    return response;
}

export const extractText=async(documentId:string,subDocumentId:string)=>{
    const response:AxiosResponse<any>=await instance.post(`${Document_Process_Url.EXTRACT_TEXT}/${documentId}/sub-document/${subDocumentId}/extract-text`,{});
    return response;
}
export const getDocumentDetailById=async(documentId:string)=>{
    const response:AxiosResponse<any>=await instance.get(`${Document_Process_Url.GET_DOCUMENT_DATA}${documentId}`);
    return response;
}
export const deleteParentDocumentById=async(documentId:string)=>{
    const response:AxiosResponse<any>=await instance.delete(`${Document_Process_Url.DELETE_PARENT_DOCUMENT}${documentId}`);
    return response;
}
export const getSignedUrl=async(payload:any)=>{
    const response:AxiosResponse<any>=await instance.post(`${Document_Process_Url.GET_SIGNED_URL}`,payload)
    return response;
}
export const getDownloadPDFBuffer=async(payload:any)=>{
    const response:AxiosResponse<any>=await instance.post(`${Document_Process_Url.GET_DOWNLOAD_PDF_BUFFER}`,payload);
    return response;
}
