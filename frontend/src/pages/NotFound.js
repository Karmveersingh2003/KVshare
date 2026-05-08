import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiHome } from 'react-icons/fi';

export default function NotFound() {
  const navigate = useNavigate();
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ fontSize: 80 }}>🔒</motion.div>
      <h2 style={{ fontSize: 24, fontWeight: 700 }}>Page Not Found</h2>
      <p style={{ color: 'var(--text-secondary)' }}>This room may have expired or doesn't exist.</p>
      <button
        onClick={() => navigate('/')}
        style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--accent)', color: '#fff', padding: '12px 24px', borderRadius: 'var(--radius)', fontWeight: 600 }}
      >
        <FiHome /> Go Home
      </button>
    </div>
  );
}
