import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client.js'
import { useAuth } from './useAuth.js'

export function useSubscribers() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const subscribersQuery = useQuery({
    queryKey: ['subscribers', user?.id],
    queryFn: () => api.get('/api/subscribers'),
    enabled: !!user,
  })

  const createSubscriber = useMutation({
    mutationFn: (data) => api.post('/api/subscribers', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subscribers'] }),
  })

  const updateSubscriber = useMutation({
    mutationFn: ({ id, ...updates }) => api.patch(`/api/subscribers/${id}`, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subscribers'] }),
  })

  const deleteSubscriber = useMutation({
    mutationFn: (id) => api.delete(`/api/subscribers/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subscribers'] }),
  })

  const importSubscribers = useMutation({
    mutationFn: (subscribers) => api.post('/api/subscribers/import', { subscribers }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['subscribers'] }),
  })

  return {
    subscribers: subscribersQuery.data ?? [],
    isLoading: subscribersQuery.isLoading,
    error: subscribersQuery.error,
    createSubscriber,
    updateSubscriber,
    deleteSubscriber,
    importSubscribers,
  }
}
