import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import SearchOverlay from '../components/SearchOverlay';
export default function MainLayout() { const [search, setSearch] = useState(false); return <><Navbar onSearch={() => setSearch(true)} /><SearchOverlay open={search} onClose={() => setSearch(false)} /><main><Outlet /></main><Footer /></>; }
