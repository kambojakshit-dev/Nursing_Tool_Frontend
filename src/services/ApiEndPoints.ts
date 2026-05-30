export const Authentication_Url = {
  LOGIN: "/api/user/login",
  CREATE_USER:"/api/user/create",
  CREATE_NURSE:"/api/user/create-nurse",
  UPDATE_NURSE:'/api/user/update',
} as const;

export const User_Url={
  GET_USER_LIST:"/api/user/list",
  GET_ROLE_LIST:'/api/user/roles',
  UPDATE_USER_STATUS:"/api/user/update-status",
  GET_USER_DETAILS:'/api/user/profile-details',
  USER_PASSWORD_UPDATE:"/api/user/update-password",
  SEND_OTP:"/api/user/send-otp",
  VERIFY_OTP:"/api/user/verify-otp",
  UPDATE_PASSWORD_BY_EMAIL:"/api/user/update-password-by-email",
  GET_DASHBOARD_COUNT:'/api/user/dashboard-count',
  BULK_UPLOAD_NURSES:'/api/user/bulk-upload-nurse',
  DELETE_NURSE:'/api/user/delete-nurse'
}
 
export const Dashboard_Url={
  GET_DASHBOARD_COUNT:"/api/user/dashboard-count/admin",
  GET_NURSE_DASHBOARD_COUNT:"/api/user/dashboard-count/nurse",
}
export const Document_Process_Url={
  UPLOAD_DOCUMENT:"/api/document/upload",
  EXTRACT_DATA_FOR_DOCUMENT:'/api/document',
  GENERATE_REPORT:'/api/document/generate-report',
  GET_DOCUMENT_LIST:"/api/document/list-nurse-documents",
  GET_COMPLETED_DOCUMENT_LIST:'/api/document/list-nurse-documents',
  DELETE_DOCUMENT:'/api/document/sub-document/',
  DELETE_PARENT_DOCUMENT:'/api/document/',
  GET_LOGS:"/api/document/admin/logs",
  EXTRACT_TEXT:'/api/document',
  GET_DOCUMENT_DATA:"/api/document/",
  GET_SIGNED_URL:"/api/document/get-signed-url",
  GET_DOWNLOAD_PDF_BUFFER:"/api/document/download",
  CONFIRM_UPLOAD:"/api/document/confirm-upload"
}
export const Faq_url={
  FAQ_CREATE:'/api/faq/create',
  FAQ_LIST:"/api/faq/list",
  FAQ_UPDATE:"/api/faq/update",
  FAQ_DELETE:'/api/faq/'
}
export const Contact_Us={
  CREATE_CONTACT:"/api/contact-request/send",
  GET_CONTACT_REQUEST:'/api/contact-request/list'
}
