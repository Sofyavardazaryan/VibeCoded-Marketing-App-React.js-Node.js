import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../api/client.js'
import { useAuth } from './useAuth.js'

export function useAudienceSegments() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  const segmentsQuery = useQuery({
    queryKey: ['segments', user?.id],
    queryFn: () => api.get('/api/segments'),
    enabled: !!user,
  })

  const createSegment = useMutation({
    mutationFn: (data) => api.post('/api/segments', data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['segments'] }),
  })

  const updateSegment = useMutation({
    mutationFn: ({ id, ...updates }) => api.patch(`/api/segments/${id}`, updates),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['segments'] }),
  })

  const deleteSegment = useMutation({
    mutationFn: (id) => api.delete(`/api/segments/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['segments'] }),
  })

  return {
    segments: segmentsQuery.data ?? [],
    isLoading: segmentsQuery.isLoading,
    error: segmentsQuery.error,
    createSegment,
    updateSegment,
    deleteSegment,
  }
}
