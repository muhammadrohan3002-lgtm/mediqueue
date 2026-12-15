import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '../components/layout/RootLayout';
import { GuestRoute } from './GuestRoute';
import { HomePage } from '../pages/HomePage';
import { TutorsPage } from '../pages/TutorsPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { AddTutorPage } from '../pages/AddTutorPage';
import { TutorDetailsPage } from '../pages/TutorDetailsPage';
import { MyTutorsPage } from '../pages/MyTutorsPage';
import { MyBookedSessionsPage } from '../pages/MyBookedSessionsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ErrorPage } from '../pages/ErrorPage';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'tutors', element: <TutorsPage /> },
      {
        path: 'login',
        element: (
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        ),
      },
      {
        path: 'register',
        element: (
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        ),
      },
      { path: 'add-tutor', element: <AddTutorPage /> },
      { path: 'tutors/:id', element: <TutorDetailsPage /> },
      { path: 'my-tutors', element: <MyTutorsPage /> },
      { path: 'my-bookings', element: <MyBookedSessionsPage /> },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
]);
