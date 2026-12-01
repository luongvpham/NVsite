/**
 * GENERATED — DO NOT EDIT (pnpm gen:api)
 */
import {
  useMutation,
  useQuery
} from '@tanstack/react-query';
import type {
  DataTag,
  DefinedInitialDataOptions,
  DefinedUseQueryResult,
  MutationFunction,
  QueryClient,
  QueryFunction,
  QueryKey,
  UndefinedInitialDataOptions,
  UseMutationOptions,
  UseMutationResult,
  UseQueryOptions,
  UseQueryResult
} from '@tanstack/react-query';

import type {
  BindingUsageDto,
  CreateServiceCommand,
  CreateServiceGroupCommand,
  HttpValidationProblemDetails,
  ProblemDetails,
  ReorderServiceGroupsRequest,
  ReorderServicesRequest,
  ServiceBindingDataDto,
  ServiceDto,
  ServiceGroupDto,
  UpdateServiceGroupRequest,
  UpdateServiceRequest
} from '.././model';

import { customInstance } from '../../../mutator/axios-instance';


type SecondParameter<T extends (...args: never) => unknown> = Parameters<T>[1];



export const getPublicServiceBindingData = (
    
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<ServiceBindingDataDto>(
      {url: `/api/site/services`, method: 'GET', signal
    },
      options);
    }
  



export const getGetPublicServiceBindingDataQueryKey = () => {
    return [
    `/api/site/services`
    ] as const;
    }

    
export const getGetPublicServiceBindingDataQueryOptions = <TData = Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError = void | ProblemDetails>( options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetPublicServiceBindingDataQueryKey();

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getPublicServiceBindingData>>> = ({ signal }) => getPublicServiceBindingData(requestOptions, signal);

      

      

   return  { queryKey, queryFn, ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetPublicServiceBindingDataQueryResult = NonNullable<Awaited<ReturnType<typeof getPublicServiceBindingData>>>
export type GetPublicServiceBindingDataQueryError = void | ProblemDetails


export function useGetPublicServiceBindingData<TData = Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError = void | ProblemDetails>(
  options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicServiceBindingData>>,
          TError,
          Awaited<ReturnType<typeof getPublicServiceBindingData>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicServiceBindingData<TData = Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError = void | ProblemDetails>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getPublicServiceBindingData>>,
          TError,
          Awaited<ReturnType<typeof getPublicServiceBindingData>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetPublicServiceBindingData<TData = Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError = void | ProblemDetails>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetPublicServiceBindingData<TData = Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError = void | ProblemDetails>(
  options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getPublicServiceBindingData>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetPublicServiceBindingDataQueryOptions(options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const listServiceGroups = (
    shopId: string,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<ServiceGroupDto[]>(
      {url: `/api/shops/${shopId}/service-groups`, method: 'GET', signal
    },
      options);
    }
  



export const getListServiceGroupsQueryKey = (shopId?: string,) => {
    return [
    `/api/shops/${shopId}/service-groups`
    ] as const;
    }

    
export const getListServiceGroupsQueryOptions = <TData = Awaited<ReturnType<typeof listServiceGroups>>, TError = ProblemDetails>(shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceGroups>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListServiceGroupsQueryKey(shopId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listServiceGroups>>> = ({ signal }) => listServiceGroups(shopId, requestOptions, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(shopId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listServiceGroups>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListServiceGroupsQueryResult = NonNullable<Awaited<ReturnType<typeof listServiceGroups>>>
export type ListServiceGroupsQueryError = ProblemDetails


export function useListServiceGroups<TData = Awaited<ReturnType<typeof listServiceGroups>>, TError = ProblemDetails>(
 shopId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceGroups>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listServiceGroups>>,
          TError,
          Awaited<ReturnType<typeof listServiceGroups>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListServiceGroups<TData = Awaited<ReturnType<typeof listServiceGroups>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceGroups>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listServiceGroups>>,
          TError,
          Awaited<ReturnType<typeof listServiceGroups>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListServiceGroups<TData = Awaited<ReturnType<typeof listServiceGroups>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceGroups>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useListServiceGroups<TData = Awaited<ReturnType<typeof listServiceGroups>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServiceGroups>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListServiceGroupsQueryOptions(shopId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const createServiceGroup = (
    shopId: string,
    createServiceGroupCommand: CreateServiceGroupCommand,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<ServiceGroupDto>(
      {url: `/api/shops/${shopId}/service-groups`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: createServiceGroupCommand, signal
    },
      options);
    }
  


export const getCreateServiceGroupMutationOptions = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createServiceGroup>>, TError,{shopId: string;data: CreateServiceGroupCommand}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof createServiceGroup>>, TError,{shopId: string;data: CreateServiceGroupCommand}, TContext> => {

const mutationKey = ['createServiceGroup'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createServiceGroup>>, {shopId: string;data: CreateServiceGroupCommand}> = (props) => {
          const {shopId,data} = props ?? {};

          return  createServiceGroup(shopId,data,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateServiceGroupMutationResult = NonNullable<Awaited<ReturnType<typeof createServiceGroup>>>
    export type CreateServiceGroupMutationBody = CreateServiceGroupCommand
    export type CreateServiceGroupMutationError = ProblemDetails | HttpValidationProblemDetails

    export const useCreateServiceGroup = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createServiceGroup>>, TError,{shopId: string;data: CreateServiceGroupCommand}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createServiceGroup>>,
        TError,
        {shopId: string;data: CreateServiceGroupCommand},
        TContext
      > => {

      const mutationOptions = getCreateServiceGroupMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const reorderServiceGroups = (
    shopId: string,
    reorderServiceGroupsRequest: ReorderServiceGroupsRequest,
 options?: SecondParameter<typeof customInstance>,) => {
      
      
      return customInstance<ServiceGroupDto[]>(
      {url: `/api/shops/${shopId}/service-groups/order`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: reorderServiceGroupsRequest
    },
      options);
    }
  


export const getReorderServiceGroupsMutationOptions = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reorderServiceGroups>>, TError,{shopId: string;data: ReorderServiceGroupsRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof reorderServiceGroups>>, TError,{shopId: string;data: ReorderServiceGroupsRequest}, TContext> => {

const mutationKey = ['reorderServiceGroups'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reorderServiceGroups>>, {shopId: string;data: ReorderServiceGroupsRequest}> = (props) => {
          const {shopId,data} = props ?? {};

          return  reorderServiceGroups(shopId,data,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReorderServiceGroupsMutationResult = NonNullable<Awaited<ReturnType<typeof reorderServiceGroups>>>
    export type ReorderServiceGroupsMutationBody = ReorderServiceGroupsRequest
    export type ReorderServiceGroupsMutationError = ProblemDetails | HttpValidationProblemDetails

    export const useReorderServiceGroups = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reorderServiceGroups>>, TError,{shopId: string;data: ReorderServiceGroupsRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reorderServiceGroups>>,
        TError,
        {shopId: string;data: ReorderServiceGroupsRequest},
        TContext
      > => {

      const mutationOptions = getReorderServiceGroupsMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const updateServiceGroup = (
    shopId: string,
    groupId: number,
    updateServiceGroupRequest: UpdateServiceGroupRequest,
 options?: SecondParameter<typeof customInstance>,) => {
      
      
      return customInstance<ServiceGroupDto>(
      {url: `/api/shops/${shopId}/service-groups/${groupId}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: updateServiceGroupRequest
    },
      options);
    }
  


export const getUpdateServiceGroupMutationOptions = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateServiceGroup>>, TError,{shopId: string;groupId: number;data: UpdateServiceGroupRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof updateServiceGroup>>, TError,{shopId: string;groupId: number;data: UpdateServiceGroupRequest}, TContext> => {

const mutationKey = ['updateServiceGroup'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateServiceGroup>>, {shopId: string;groupId: number;data: UpdateServiceGroupRequest}> = (props) => {
          const {shopId,groupId,data} = props ?? {};

          return  updateServiceGroup(shopId,groupId,data,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateServiceGroupMutationResult = NonNullable<Awaited<ReturnType<typeof updateServiceGroup>>>
    export type UpdateServiceGroupMutationBody = UpdateServiceGroupRequest
    export type UpdateServiceGroupMutationError = ProblemDetails | HttpValidationProblemDetails

    export const useUpdateServiceGroup = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateServiceGroup>>, TError,{shopId: string;groupId: number;data: UpdateServiceGroupRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateServiceGroup>>,
        TError,
        {shopId: string;groupId: number;data: UpdateServiceGroupRequest},
        TContext
      > => {

      const mutationOptions = getUpdateServiceGroupMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const deleteServiceGroup = (
    shopId: string,
    groupId: number,
 options?: SecondParameter<typeof customInstance>,) => {
      
      
      return customInstance<void>(
      {url: `/api/shops/${shopId}/service-groups/${groupId}`, method: 'DELETE'
    },
      options);
    }
  


export const getDeleteServiceGroupMutationOptions = <TError = ProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteServiceGroup>>, TError,{shopId: string;groupId: number}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof deleteServiceGroup>>, TError,{shopId: string;groupId: number}, TContext> => {

const mutationKey = ['deleteServiceGroup'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteServiceGroup>>, {shopId: string;groupId: number}> = (props) => {
          const {shopId,groupId} = props ?? {};

          return  deleteServiceGroup(shopId,groupId,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteServiceGroupMutationResult = NonNullable<Awaited<ReturnType<typeof deleteServiceGroup>>>
    
    export type DeleteServiceGroupMutationError = ProblemDetails

    export const useDeleteServiceGroup = <TError = ProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteServiceGroup>>, TError,{shopId: string;groupId: number}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteServiceGroup>>,
        TError,
        {shopId: string;groupId: number},
        TContext
      > => {

      const mutationOptions = getDeleteServiceGroupMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const getServiceGroupUsages = (
    shopId: string,
    groupId: number,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<BindingUsageDto[]>(
      {url: `/api/shops/${shopId}/service-groups/${groupId}/usages`, method: 'GET', signal
    },
      options);
    }
  



export const getGetServiceGroupUsagesQueryKey = (shopId?: string,
    groupId?: number,) => {
    return [
    `/api/shops/${shopId}/service-groups/${groupId}/usages`
    ] as const;
    }

    
export const getGetServiceGroupUsagesQueryOptions = <TData = Awaited<ReturnType<typeof getServiceGroupUsages>>, TError = ProblemDetails>(shopId: string,
    groupId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceGroupUsages>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetServiceGroupUsagesQueryKey(shopId,groupId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getServiceGroupUsages>>> = ({ signal }) => getServiceGroupUsages(shopId,groupId, requestOptions, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(shopId && groupId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getServiceGroupUsages>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetServiceGroupUsagesQueryResult = NonNullable<Awaited<ReturnType<typeof getServiceGroupUsages>>>
export type GetServiceGroupUsagesQueryError = ProblemDetails


export function useGetServiceGroupUsages<TData = Awaited<ReturnType<typeof getServiceGroupUsages>>, TError = ProblemDetails>(
 shopId: string,
    groupId: number, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceGroupUsages>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getServiceGroupUsages>>,
          TError,
          Awaited<ReturnType<typeof getServiceGroupUsages>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetServiceGroupUsages<TData = Awaited<ReturnType<typeof getServiceGroupUsages>>, TError = ProblemDetails>(
 shopId: string,
    groupId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceGroupUsages>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getServiceGroupUsages>>,
          TError,
          Awaited<ReturnType<typeof getServiceGroupUsages>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetServiceGroupUsages<TData = Awaited<ReturnType<typeof getServiceGroupUsages>>, TError = ProblemDetails>(
 shopId: string,
    groupId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceGroupUsages>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetServiceGroupUsages<TData = Awaited<ReturnType<typeof getServiceGroupUsages>>, TError = ProblemDetails>(
 shopId: string,
    groupId: number, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceGroupUsages>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetServiceGroupUsagesQueryOptions(shopId,groupId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const listServices = (
    shopId: string,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<ServiceDto[]>(
      {url: `/api/shops/${shopId}/services`, method: 'GET', signal
    },
      options);
    }
  



export const getListServicesQueryKey = (shopId?: string,) => {
    return [
    `/api/shops/${shopId}/services`
    ] as const;
    }

    
export const getListServicesQueryOptions = <TData = Awaited<ReturnType<typeof listServices>>, TError = ProblemDetails>(shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServices>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getListServicesQueryKey(shopId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof listServices>>> = ({ signal }) => listServices(shopId, requestOptions, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(shopId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof listServices>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type ListServicesQueryResult = NonNullable<Awaited<ReturnType<typeof listServices>>>
export type ListServicesQueryError = ProblemDetails


export function useListServices<TData = Awaited<ReturnType<typeof listServices>>, TError = ProblemDetails>(
 shopId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServices>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof listServices>>,
          TError,
          Awaited<ReturnType<typeof listServices>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListServices<TData = Awaited<ReturnType<typeof listServices>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServices>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof listServices>>,
          TError,
          Awaited<ReturnType<typeof listServices>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useListServices<TData = Awaited<ReturnType<typeof listServices>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServices>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useListServices<TData = Awaited<ReturnType<typeof listServices>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof listServices>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getListServicesQueryOptions(shopId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const createService = (
    shopId: string,
    createServiceCommand: CreateServiceCommand,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<ServiceDto>(
      {url: `/api/shops/${shopId}/services`, method: 'POST',
      headers: {'Content-Type': 'application/json', },
      data: createServiceCommand, signal
    },
      options);
    }
  


export const getCreateServiceMutationOptions = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createService>>, TError,{shopId: string;data: CreateServiceCommand}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof createService>>, TError,{shopId: string;data: CreateServiceCommand}, TContext> => {

const mutationKey = ['createService'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof createService>>, {shopId: string;data: CreateServiceCommand}> = (props) => {
          const {shopId,data} = props ?? {};

          return  createService(shopId,data,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type CreateServiceMutationResult = NonNullable<Awaited<ReturnType<typeof createService>>>
    export type CreateServiceMutationBody = CreateServiceCommand
    export type CreateServiceMutationError = ProblemDetails | HttpValidationProblemDetails

    export const useCreateService = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof createService>>, TError,{shopId: string;data: CreateServiceCommand}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof createService>>,
        TError,
        {shopId: string;data: CreateServiceCommand},
        TContext
      > => {

      const mutationOptions = getCreateServiceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const getOwnerServiceBindingData = (
    shopId: string,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<ServiceBindingDataDto>(
      {url: `/api/shops/${shopId}/services/binding-data`, method: 'GET', signal
    },
      options);
    }
  



export const getGetOwnerServiceBindingDataQueryKey = (shopId?: string,) => {
    return [
    `/api/shops/${shopId}/services/binding-data`
    ] as const;
    }

    
export const getGetOwnerServiceBindingDataQueryOptions = <TData = Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError = ProblemDetails>(shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetOwnerServiceBindingDataQueryKey(shopId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getOwnerServiceBindingData>>> = ({ signal }) => getOwnerServiceBindingData(shopId, requestOptions, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(shopId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetOwnerServiceBindingDataQueryResult = NonNullable<Awaited<ReturnType<typeof getOwnerServiceBindingData>>>
export type GetOwnerServiceBindingDataQueryError = ProblemDetails


export function useGetOwnerServiceBindingData<TData = Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError = ProblemDetails>(
 shopId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerServiceBindingData>>,
          TError,
          Awaited<ReturnType<typeof getOwnerServiceBindingData>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerServiceBindingData<TData = Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getOwnerServiceBindingData>>,
          TError,
          Awaited<ReturnType<typeof getOwnerServiceBindingData>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetOwnerServiceBindingData<TData = Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetOwnerServiceBindingData<TData = Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError = ProblemDetails>(
 shopId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getOwnerServiceBindingData>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetOwnerServiceBindingDataQueryOptions(shopId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




export const reorderServices = (
    shopId: string,
    reorderServicesRequest: ReorderServicesRequest,
 options?: SecondParameter<typeof customInstance>,) => {
      
      
      return customInstance<ServiceDto[]>(
      {url: `/api/shops/${shopId}/services/order`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: reorderServicesRequest
    },
      options);
    }
  


export const getReorderServicesMutationOptions = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reorderServices>>, TError,{shopId: string;data: ReorderServicesRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof reorderServices>>, TError,{shopId: string;data: ReorderServicesRequest}, TContext> => {

const mutationKey = ['reorderServices'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof reorderServices>>, {shopId: string;data: ReorderServicesRequest}> = (props) => {
          const {shopId,data} = props ?? {};

          return  reorderServices(shopId,data,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type ReorderServicesMutationResult = NonNullable<Awaited<ReturnType<typeof reorderServices>>>
    export type ReorderServicesMutationBody = ReorderServicesRequest
    export type ReorderServicesMutationError = ProblemDetails | HttpValidationProblemDetails

    export const useReorderServices = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof reorderServices>>, TError,{shopId: string;data: ReorderServicesRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof reorderServices>>,
        TError,
        {shopId: string;data: ReorderServicesRequest},
        TContext
      > => {

      const mutationOptions = getReorderServicesMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const updateService = (
    shopId: string,
    serviceId: string,
    updateServiceRequest: UpdateServiceRequest,
 options?: SecondParameter<typeof customInstance>,) => {
      
      
      return customInstance<ServiceDto>(
      {url: `/api/shops/${shopId}/services/${serviceId}`, method: 'PUT',
      headers: {'Content-Type': 'application/json', },
      data: updateServiceRequest
    },
      options);
    }
  


export const getUpdateServiceMutationOptions = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateService>>, TError,{shopId: string;serviceId: string;data: UpdateServiceRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof updateService>>, TError,{shopId: string;serviceId: string;data: UpdateServiceRequest}, TContext> => {

const mutationKey = ['updateService'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof updateService>>, {shopId: string;serviceId: string;data: UpdateServiceRequest}> = (props) => {
          const {shopId,serviceId,data} = props ?? {};

          return  updateService(shopId,serviceId,data,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type UpdateServiceMutationResult = NonNullable<Awaited<ReturnType<typeof updateService>>>
    export type UpdateServiceMutationBody = UpdateServiceRequest
    export type UpdateServiceMutationError = ProblemDetails | HttpValidationProblemDetails

    export const useUpdateService = <TError = ProblemDetails | HttpValidationProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof updateService>>, TError,{shopId: string;serviceId: string;data: UpdateServiceRequest}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof updateService>>,
        TError,
        {shopId: string;serviceId: string;data: UpdateServiceRequest},
        TContext
      > => {

      const mutationOptions = getUpdateServiceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const deleteService = (
    shopId: string,
    serviceId: string,
 options?: SecondParameter<typeof customInstance>,) => {
      
      
      return customInstance<void>(
      {url: `/api/shops/${shopId}/services/${serviceId}`, method: 'DELETE'
    },
      options);
    }
  


export const getDeleteServiceMutationOptions = <TError = ProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteService>>, TError,{shopId: string;serviceId: string}, TContext>, request?: SecondParameter<typeof customInstance>}
): UseMutationOptions<Awaited<ReturnType<typeof deleteService>>, TError,{shopId: string;serviceId: string}, TContext> => {

const mutationKey = ['deleteService'];
const {mutation: mutationOptions, request: requestOptions} = options ?
      options.mutation && 'mutationKey' in options.mutation && options.mutation.mutationKey ?
      options
      : {...options, mutation: {...options.mutation, mutationKey}}
      : {mutation: { mutationKey, }, request: undefined};

      


      const mutationFn: MutationFunction<Awaited<ReturnType<typeof deleteService>>, {shopId: string;serviceId: string}> = (props) => {
          const {shopId,serviceId} = props ?? {};

          return  deleteService(shopId,serviceId,requestOptions)
        }

        


  return  { mutationFn, ...mutationOptions }}

    export type DeleteServiceMutationResult = NonNullable<Awaited<ReturnType<typeof deleteService>>>
    
    export type DeleteServiceMutationError = ProblemDetails

    export const useDeleteService = <TError = ProblemDetails,
    TContext = unknown>(options?: { mutation?:UseMutationOptions<Awaited<ReturnType<typeof deleteService>>, TError,{shopId: string;serviceId: string}, TContext>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient): UseMutationResult<
        Awaited<ReturnType<typeof deleteService>>,
        TError,
        {shopId: string;serviceId: string},
        TContext
      > => {

      const mutationOptions = getDeleteServiceMutationOptions(options);

      return useMutation(mutationOptions, queryClient);
    }
    export const getServiceUsages = (
    shopId: string,
    serviceId: string,
 options?: SecondParameter<typeof customInstance>,signal?: AbortSignal
) => {
      
      
      return customInstance<BindingUsageDto[]>(
      {url: `/api/shops/${shopId}/services/${serviceId}/usages`, method: 'GET', signal
    },
      options);
    }
  



export const getGetServiceUsagesQueryKey = (shopId?: string,
    serviceId?: string,) => {
    return [
    `/api/shops/${shopId}/services/${serviceId}/usages`
    ] as const;
    }

    
export const getGetServiceUsagesQueryOptions = <TData = Awaited<ReturnType<typeof getServiceUsages>>, TError = ProblemDetails>(shopId: string,
    serviceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceUsages>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
) => {

const {query: queryOptions, request: requestOptions} = options ?? {};

  const queryKey =  queryOptions?.queryKey ?? getGetServiceUsagesQueryKey(shopId,serviceId);

  

    const queryFn: QueryFunction<Awaited<ReturnType<typeof getServiceUsages>>> = ({ signal }) => getServiceUsages(shopId,serviceId, requestOptions, signal);

      

      

   return  { queryKey, queryFn, enabled: !!(shopId && serviceId), ...queryOptions} as UseQueryOptions<Awaited<ReturnType<typeof getServiceUsages>>, TError, TData> & { queryKey: DataTag<QueryKey, TData, TError> }
}

export type GetServiceUsagesQueryResult = NonNullable<Awaited<ReturnType<typeof getServiceUsages>>>
export type GetServiceUsagesQueryError = ProblemDetails


export function useGetServiceUsages<TData = Awaited<ReturnType<typeof getServiceUsages>>, TError = ProblemDetails>(
 shopId: string,
    serviceId: string, options: { query:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceUsages>>, TError, TData>> & Pick<
        DefinedInitialDataOptions<
          Awaited<ReturnType<typeof getServiceUsages>>,
          TError,
          Awaited<ReturnType<typeof getServiceUsages>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  DefinedUseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetServiceUsages<TData = Awaited<ReturnType<typeof getServiceUsages>>, TError = ProblemDetails>(
 shopId: string,
    serviceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceUsages>>, TError, TData>> & Pick<
        UndefinedInitialDataOptions<
          Awaited<ReturnType<typeof getServiceUsages>>,
          TError,
          Awaited<ReturnType<typeof getServiceUsages>>
        > , 'initialData'
      >, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }
export function useGetServiceUsages<TData = Awaited<ReturnType<typeof getServiceUsages>>, TError = ProblemDetails>(
 shopId: string,
    serviceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceUsages>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient
  ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> }

export function useGetServiceUsages<TData = Awaited<ReturnType<typeof getServiceUsages>>, TError = ProblemDetails>(
 shopId: string,
    serviceId: string, options?: { query?:Partial<UseQueryOptions<Awaited<ReturnType<typeof getServiceUsages>>, TError, TData>>, request?: SecondParameter<typeof customInstance>}
 , queryClient?: QueryClient 
 ):  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> } {

  const queryOptions = getGetServiceUsagesQueryOptions(shopId,serviceId,options)

  const query = useQuery(queryOptions, queryClient) as  UseQueryResult<TData, TError> & { queryKey: DataTag<QueryKey, TData, TError> };

  query.queryKey = queryOptions.queryKey ;

  return query;
}




