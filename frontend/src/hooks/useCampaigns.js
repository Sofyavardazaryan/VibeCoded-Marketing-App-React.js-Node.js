import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client.js'
import { useAuth } from './useAuth.js'

export function useCampaigns() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const campaignsQuery = useQuery({
    queryKey: ['campaigns', user?.id],
    queryFn: () => api.get('/api/campaigns'),
    enabled: !!user,
  })

  const createCampaign = useMutation({
    mutationFn: (data) => api.post('/api/campaigns', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  })

  const updateCampaign = useMutation({
    mutationFn: ({ id, ...updates }) => api.patch(`/api/campaigns/${id}`, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  })

  const deleteCampaign = useMutation({
    mutationFn: (id) => api.delete(`/api/campaigns/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['campaigns'] }),
  })

  return {
    campaigns: campaignsQuery.data ?? [],
    isLoading: campaignsQuery.isLoading,
    error: campaignsQuery.error,
    createCampaign,
    updateCampaign,
    deleteCampaign,
  }
}
