import React from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';

// AdminLayout is now just a pass-through component. 
// The actual layout (Sidebar + Header) is handled entirely within AdminPanel.jsx 
// to allow easy state management of tabs without complex routing.
export default function AdminLayout({ children }) {
    return (
        <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
            {children}
        </div>
    );
}
