import { useMutation, useQueryClient } from "@tanstack/react-query";
import { login, type LoginProps } from "../../services/UserApi/UsetApi";
export const useLogin=()=>{
  const queryClient=useQueryClient();
  return useMutation({
    mutationFn:(payload:LoginProps)=>login(payload),
    onSuccess:()=>{
      void queryClient.invalidateQueries({queryKey:['']})
    }
  })
}