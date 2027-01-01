import { createBrowserRouter } from 'react-router';
import RootLayout from './routes/RootLayout.jsx';
import { GuestOnly, RequireAdmin, RequireAuth, RequireVerified } from './routes/guards.jsx';
import AppLayout from './layouts/AppLayout.jsx';
import WelcomePage from './pages/auth/WelcomePage.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import SignUpPage from './pages/auth/SignUpPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';
import VerifyChoicePage from './pages/verify/VerifyChoicePage.jsx';
import UniversityEmailPage from './pages/verify/UniversityEmailPage.jsx';
import EnterCodePage from './pages/verify/EnterCodePage.jsx';
import EsnCardPage from './pages/verify/EsnCardPage.jsx';
import VerifiedPage from './pages/verify/VerifiedPage.jsx';
import ProfileSetupPage from './pages/verify/ProfileSetupPage.jsx';
import HomePage from './pages/HomePage.jsx';
import SearchPage from './pages/browse/SearchPage.jsx';
import SearchStartPage from './pages/browse/SearchStartPage.jsx';
import FiltersPage from './pages/browse/FiltersPage.jsx';
import ReservePage from './pages/reservations/ReservePage.jsx';
import PaymentPage from './pages/reservations/PaymentPage.jsx';
import ReservationPage from './pages/reservations/ReservationPage.jsx';
import BookDatesPage from './pages/bookings/BookDatesPage.jsx';
import BookingPage from './pages/bookings/BookingPage.jsx';
import ItemPage from './pages/browse/ItemPage.jsx';
import SellPage from './pages/sell/SellPage.jsx';
import DetailsStep from './pages/sell/DetailsStep.jsx';
import PhotosStep from './pages/sell/PhotosStep.jsx';
import PickupStep from './pages/sell/PickupStep.jsx';
import PreviewPage from './pages/sell/PreviewPage.jsx';
import PublishedPage from './pages/sell/PublishedPage.jsx';
import MyListingsPage from './pages/listings/MyListingsPage.jsx';
import MyBookingsPage from './pages/bookings/MyBookingsPage.jsx';
import MyReservationsPage from './pages/reservations/MyReservationsPage.jsx';
import MessagesPage from './pages/MessagesPage.jsx';
import ProfilePage from './pages/profile/ProfilePage.jsx';
import AdminVerificationsPage from './pages/admin/AdminVerificationsPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        element: <GuestOnly />,
        children: [
          { path: 'welcome', element: <WelcomePage /> },
          { path: 'login', element: <LoginPage /> },
          { path: 'signup', element: <SignUpPage /> },
          { path: 'forgot-password', element: <ForgotPasswordPage /> },
        ],
      },
      {
        element: <RequireAuth />,
        children: [
          { path: 'verify', element: <VerifyChoicePage /> },
          { path: 'verify/email', element: <UniversityEmailPage /> },
          { path: 'verify/code', element: <EnterCodePage /> },
          { path: 'verify/esncard', element: <EsnCardPage /> },
          { path: 'verify/done', element: <VerifiedPage /> },
          { path: 'profile/setup', element: <ProfileSetupPage /> },
          { path: 'sell', element: <SellPage /> },
          { path: 'listings/:id', element: <ItemPage /> },
          { path: 'search/start', element: <SearchStartPage /> },
          { path: 'search/filters', element: <FiltersPage /> },
          { path: 'reservations/:id', element: <ReservationPage /> },
          { path: 'bookings/:id', element: <BookingPage /> },
          {
            element: <RequireVerified />,
            children: [
              { path: 'sell/:id/details', element: <DetailsStep /> },
              { path: 'sell/:id/photos', element: <PhotosStep /> },
              { path: 'sell/:id/pickup', element: <PickupStep /> },
              { path: 'sell/preview', element: <PreviewPage /> },
              { path: 'sell/published', element: <PublishedPage /> },
              { path: 'listings/:id/reserve', element: <ReservePage /> },
              { path: 'listings/:id/pay', element: <PaymentPage /> },
              { path: 'listings/:id/book', element: <BookDatesPage /> },
            ],
          },
          {
            element: <RequireAdmin />,
            children: [{ path: 'admin/verifications', element: <AdminVerificationsPage /> }],
          },
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'search', element: <SearchPage /> },
              {
                path: 'map',
                lazy: () =>
                  import('./pages/browse/MapPage.jsx').then((module) => ({
                    Component: module.default,
                  })),
              },
              { path: 'messages', element: <MessagesPage /> },
              { path: 'listings/mine', element: <MyListingsPage /> },
              { path: 'bookings', element: <MyBookingsPage /> },
              { path: 'reservations', element: <MyReservationsPage /> },
              { path: 'profile', element: <ProfilePage /> },
            ],
          },
        ],
      },
      { path: 'reset-password', element: <ResetPasswordPage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
