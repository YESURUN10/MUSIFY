import { createBrowserRouter } from 'react-router-dom';
import Layout from '../Navbar-Block/Layout';
import Login from '../Pages/Login';
import Register from '../Pages/Register';
import Resetpassword from '../Pages/Resetpassword';
import Profilecontainer from '../profile/Profilecontainer';
import Addprofile from '../profile/profile-pages/Addprofile';
import Changepassword from '../profile/Changepassword';
import Uploadphoto from '../profile/profile-pages/Uploadphoto';
import Myaccount from '../profile/profile-pages/Myaccount';
import Settings from '../profile/profile-pages/Settings';
import LikedSongs from '../profile/profile-pages/LikedSongs';
import Playlists from '../profile/profile-pages/Playlists';
import PlaylistDetail from '../profile/profile-pages/PlaylistDetail';
import Admincointainer from '../Admin/Admincointainer';
import Createalbum from '../Admin/admin-pages/Createalbum';
import AlbumContainer from '../Album/Albumcontainer';
import AlbumMainPage from '../Album/Album-pages/AlbumMainPage';
import AlbumDetails from '../Album/Album-pages/AlbumDetails';
import NotFound from '../Pages/NotFound';
import ComingSoon from '../Pages/ComingSoon';
import { ProtectedRoute, AdminRoute } from './ProtectedRoute';

export const MyMap = createBrowserRouter([
  {
    path: '/',
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      {
        path: '',
        element: <AlbumContainer />,
        children: [
          { index: true, element: <AlbumMainPage /> },
          { path: 'albumDetails/:albumTitle', element: <AlbumDetails /> },
        ],
      },
      { path: 'login',         element: <Login /> },
      { path: 'register',      element: <Register /> },
      { path: 'resetpassword', element: <Resetpassword /> },
      {
        path: 'userprofile',
        element: (
          <ProtectedRoute>
            <Profilecontainer />
          </ProtectedRoute>
        ),
        children: [
          { index: true,                        element: <Myaccount /> },
          { path: 'addprofile',                 element: <Addprofile /> },
          { path: 'changepassword',             element: <Changepassword /> },
          { path: 'uploadphoto',                element: <Uploadphoto /> },
          { path: 'liked',                      element: <LikedSongs /> },
          { path: 'playlists',                  element: <Playlists /> },
          { path: 'playlists/:id',              element: <PlaylistDetail /> },
          { path: 'settings',                   element: <Settings /> },
        ],
      },
      {
        path: 'admin',
        element: (
          <AdminRoute>
            <Admincointainer />
          </AdminRoute>
        ),
        children: [
          { index: true,      element: <Createalbum /> },
          { path: 'users',    element: <ComingSoon title="Manage Users" /> },
          { path: 'stats',    element: <ComingSoon title="Analytics" /> },
          { path: 'settings', element: <ComingSoon title="Settings" /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
]);