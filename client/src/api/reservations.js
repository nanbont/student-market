import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, post } from '../lib/api.js';

const myReservationsKey = ['reservations', 'mine'];
const reservationKey = (id) => ['reservations', id];

export function useMyReservations() {
  return useQuery({
    queryKey: myReservationsKey,
    queryFn: () => apiRequest('/reservations'),
  });
}

export function useReservation(id) {
  return useQuery({
    queryKey: reservationKey(id),
    queryFn: async () => (await apiRequest(`/reservations/${id}`)).reservation,
    enabled: Boolean(id),
  });
}

function useReservationMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      if (data?.reservation) {
        queryClient.setQueryData(reservationKey(data.reservation.id), data.reservation);
      }
      queryClient.invalidateQueries({ queryKey: myReservationsKey });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export const useReserveListing = (listingId) =>
  useReservationMutation((pickupAt) => post(`/listings/${listingId}/reservations`, { pickupAt }));

export const useConfirmReservation = (id) =>
  useReservationMutation(() => post(`/reservations/${id}/confirm`));

export const useCancelReservation = (id) =>
  useReservationMutation((reason) => post(`/reservations/${id}/cancel`, { reason }));

export const useConfirmPickup = (id) =>
  useReservationMutation(() => post(`/reservations/${id}/pickup`, {}));

export const useConfirmPickupByCode = (id) =>
  useReservationMutation((code) => post(`/reservations/${id}/pickup/code`, { code }));

export const useReportSellerNoShow = (id) =>
  useReservationMutation(() => post(`/reservations/${id}/seller-no-show`));

export const useReportBuyerNoShow = (id) =>
  useReservationMutation(() => post(`/reservations/${id}/buyer-no-show`));
