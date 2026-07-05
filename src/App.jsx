import React from 'react';
import { RouterProvider } from 'react-router-dom';
import { MyMap } from './Routes/Map';
import { Toaster } from 'react-hot-toast';

const App = () => {
  return (
    <>
      <RouterProvider router={MyMap} />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1e1b4b',
            color: '#fff',
            borderRadius: '12px',
            border: '1px solid #4c1d95',
          },
        }}
      />
    </>
  );
};

export default App;