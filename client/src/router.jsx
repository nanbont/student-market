import { createBrowserRouter } from 'react-router';
import RootLayout from './routes/RootLayout.jsx';
import { GuestOnly, RequireAdmin, RequireAuth } from './routes/guards.jsx';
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
import MapPage from './pages/MapPage.jsx';
import SellPage from './pages/SellPage.jsx';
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
          {
            element: <RequireAdmin />,
            children: [{ path: 'admin/verifications', element: <AdminVerificationsPage /> }],
          },
          {
            element: <AppLayout />,
            children: [
              { index: true, element: <HomePage /> },
              { path: 'map', element: <MapPage /> },
              { path: 'sell', element: <SellPage /> },
              { path: 'messages', element: <MessagesPage /> },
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
