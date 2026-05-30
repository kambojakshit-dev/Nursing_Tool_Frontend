import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { bulkUploadNurse, confirmUpload, createFAQ, createNurse, deleteDocument, deleteFAQ, deleteNurse, deleteParentDocumentById, extractDataForDocument, extractText, generateReport, getAdminLogs, getContactRequestList, getDashboardCount, getDocumentDetailById, getDocumentList, getDownloadPDFBuffer, getFAQlist, getNurseDashboardCount, getSignedUrl, getUserList, getUserProfileDetails, getUserProfileDetailsById, getUserRoleList, sendContactRequest, sendOTP, updateFAQ, updateNurse, updateNurseStatus, updatePasswordByEmail, updateUserPassword, uploadDocoment, verifyOTP, type BulkUploadNurseProps, type ConfirmUploadPayload, type CreateNurseProps, type DeleteNurseProps, type DocumentStatus, type FaqCreateProps, type FAQUpdateProps, type GenerateReportPayload, type SendContactRequestProps, type SendOTPProps, type UpdateNurseProps, type UpdateNurseStatusProps, type UpdatePasswordByEmailProps, type UpdateUserPasswordProps, type VerifyOTPProps } from "../../services/UserApi/UsetApi";
export const useGetUserList = (page: number, limit: number) => {
  return useQuery({
    queryKey: ["userList", page, limit],
    queryFn: () => getUserList(page, limit),
    enabled: true,
  });
};
export const useGetDocumentList=(status:DocumentStatus,page:number,limit:number,enabled:boolean=true)=>{
  return useQuery({
    queryKey:['getDocumentList',page,limit],
    queryFn:async()=>{
      return await getDocumentList(status,page,limit) 
    },
    enabled
  })
}
export const useGetFAQList=()=>{
  return useQuery({
    queryKey:['getFAQlist'],
    queryFn:async()=>{
      return await getFAQlist()
    },
    enabled:true
  })
}
export const useGetContactRequestList=(page:number,limit:number)=>{
  return useQuery({
    queryKey:['getContactRequestList',page,limit],
    queryFn:async()=>{
      return await getContactRequestList(page,limit)
    },
    enabled:true
  })
}
export const useGetDocumentDetailById=(documentId:string)=>{
  return useQuery({
    queryKey:['getDocumentDetails',documentId],
    queryFn:async()=>{
      return await getDocumentDetailById(documentId)
    },
    enabled:!!documentId
  })
}
export const useGetAdminLogs=(page:number,limit:number,search:string,fromDate:string,toDate:string,status:string)=>{
  return useQuery({
    queryKey:['getAdminLogs',page,limit,search,fromDate,toDate,status],
    queryFn:async()=>{
      return await getAdminLogs(page,limit,search,fromDate,toDate,status)
    },
    enabled:true
  })
}
export const useGetCompletedDocumentList=(status:DocumentStatus,page:number,limit:number)=>{
   return useQuery({
    queryKey:['getCurrentDocumentList',page,limit],
    queryFn:async()=>{
      return await getDocumentList(status,page,limit) 
    },
    enabled:true
  })
}
export const useGetUserRoleList = () => {
  return useQuery({
    queryKey: ['roleList'],
    queryFn: async () => {
      return await getUserRoleList()
    },
    enabled:true
  })
}
export const useGetDashboardCount=()=>{
  return useQuery({
    queryKey:['getDashboardCount'],
    queryFn:async()=>{
      return await getDashboardCount()
    },
    enabled:true
  })
}
export const useGetNurseDashboardCount=()=>{
  return useQuery({
    queryKey:['getNurseDashboardCount'],
    queryFn:async()=>{
      return await getNurseDashboardCount();
    },
    enabled:true
  })
}

export const useGetuserProfileDetails = () => {
  return useQuery({
    queryKey: ['getUserDetails'],
    queryFn: async () => {
      return await getUserProfileDetails()
    },
    enabled:true
  })
}
export const useGetUserProfileDetailsById=(id?:string)=>{
  return useQuery({
    queryKey: ['getUserDetailByid'],
    queryFn: async () => {
      return await getUserProfileDetailsById(id)
    },
    enabled:!!id
  })
}
export const useCreateNurse=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:CreateNurseProps)=>createNurse(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useBulkUploadNurse=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:BulkUploadNurseProps)=>bulkUploadNurse(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useUploadDocument=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:any)=>uploadDocoment(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useExtractDataFromDocument=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(documentId:string)=>extractDataForDocument(documentId),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useUpdateNurse=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:UpdateNurseProps)=>updateNurse(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useUpdateNurseStatus=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:UpdateNurseStatusProps)=>updateNurseStatus(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useDeleteUser=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:DeleteNurseProps)=>deleteNurse(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useUpdateUserPassword=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:UpdateUserPasswordProps)=>updateUserPassword(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useSendOtp=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:SendOTPProps)=>sendOTP(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useVerifyOtp=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:VerifyOTPProps)=>verifyOTP(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useUpdatePasswordByEmail=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:UpdatePasswordByEmailProps)=>updatePasswordByEmail(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useDeleteDocument=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(documentId:string)=>deleteDocument(documentId),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useGenerateDocument=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:GenerateReportPayload)=>generateReport(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useConfirmUpload=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:ConfirmUploadPayload)=>confirmUpload(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useCreateFAQ=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:FaqCreateProps)=>createFAQ(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useUpdateFAQ=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:FAQUpdateProps)=>updateFAQ(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useDeleteFAQ=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(id:string)=>deleteFAQ(id),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useSendContactRequest=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:SendContactRequestProps)=>sendContactRequest(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useExtractText=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:any)=>extractText(payload?.documentId,payload.subDocumentId),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useDeleteParentDocumentById=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(documentId:string)=>deleteParentDocumentById(documentId),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useGetSignedUrl=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:any)=>getSignedUrl(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
export const useGetDownloadPDFBuffer=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:any)=>getDownloadPDFBuffer(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}
