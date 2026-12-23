import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, post } from '../lib/api.js';

const myBookingsKey = ['bookings', 'mine'];
const bookingKey = (id) => ['bookings', id];

export function useMyBookings() {
  return useQuery({
    queryKey: myBookingsKey,
    queryFn: () => apiRequest('/bookings'),
  });
}

function useBookingMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      if (data?.booking) {
        queryClient.setQueryData(bookingKey(data.booking.id), data.booking);
      }
      queryClient.invalidateQueries({ queryKey: myBookingsKey });
      queryClient.invalidateQueries({ queryKey: ['listings'] });
    },
  });
}

export const useRequestBooking = (listingId) =>
  useBookingMutation((dates) => post(`/listings/${listingId}/bookings`, dates));

export const useAcceptBooking = (id) => useBookingMutation(() => post(`/bookings/${id}/accept`));

export const useDeclineBooking = (id) =>
  useBookingMutation((reason) => post(`/bookings/${id}/decline`, { reason }));

export const usePayBooking = (id) => useBookingMutation(() => post(`/bookings/${id}/pay`));

export const useMoveOutCheck = (id) =>
  useBookingMutation((payload) => post(`/bookings/${id}/move-out`, payload));
