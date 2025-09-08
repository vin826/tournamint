'use client';

import React from 'react';
import { motion } from 'motion/react';
import { User, Tournament } from '../../lib/types';
import TournamentCard from '../common/TournamentCard';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

interface UserProfileProps {
  user: User;
  allTournaments: Tournament[];
  onSelectTournament: (tournamentId: string) => void;
  onViewParticipants: (tournamentId: string) => void;
}

const listVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: {
            staggerChildren: 0.1,
        },
    },
};

const UserProfile: React.FC<UserProfileProps> = ({ user, allTournaments, onSelectTournament, onViewParticipants }) => {
    const joinedTournaments = allTournaments.filter(t => t.participants.includes(user.id));
    const upcomingTournaments = joinedTournaments.filter(t => t.status === 'upcoming' || t.status === 'ongoing');
    const pastTournaments = joinedTournaments.filter(t => t.status === 'completed');

    // Mock chart data
    const chartData = [
        { name: 'Jan', earnings: 400, spend: 240 },
        { name: 'Feb', earnings: 300, spend: 139 },
        { name: 'Mar', earnings: 200, spend: 980 },
        { name: 'Apr', earnings: 278, spend: 390 },
        { name: 'May', earnings: 189, spend: 480 },
    ];

    return (
        <div className="p-4">
            <div className="flex items-center space-x-4 mb-6">
                <img src={user.avatar_url} alt={user.username} className="w-20 h-20 rounded-full border-2 border-brand-primary" />
                <div>
                    <h2 className="text-2xl font-bold">{user.username}</h2>
                    <p className="text-dark-text-secondary">Pro Tier Player</p>
                </div>
            </div>

            <div className="bg-dark-card p-4 rounded-lg mb-6">
                <h3 className="text-lg font-bold mb-2">Earnings Overview (Mock)</h3>
                <div style={{ width: '100%', height: 200 }}>
                    <ResponsiveContainer>
                        <BarChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                             <CartesianGrid strokeDasharray="3 3" stroke="#38444D" />
                            <XAxis dataKey="name" stroke="#8899A6" fontSize={12} />
                            <YAxis stroke="#8899A6" fontSize={12} />
                            <Tooltip contentStyle={{ backgroundColor: '#192734', border: '1px solid #38444D' }} />
                            <Bar dataKey="earnings" fill="#4ade80" name="Earnings (DLS)" />
                            <Bar dataKey="spend" fill="#f87171" name="Spend (DLS)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
            
            <section>
                <h3 className="text-xl font-bold mb-2 text-dark-text">My Upcoming Tournaments</h3>
                 <motion.div initial="hidden" animate="visible" variants={listVariants}>
                    {upcomingTournaments.length > 0 ? (
                        upcomingTournaments.map((t, index) => <TournamentCard key={t.id} tournament={t} isJoined={true} onSelect={onSelectTournament} onViewParticipants={onViewParticipants} index={index}/>)
                    ) : (
                        <p className="text-dark-text-secondary p-4 text-center">You haven't joined any upcoming tournaments yet.</p>
                    )}
                </motion.div>
            </section>

            <section className="mt-6">
                <h3 className="text-xl font-bold mb-2 text-dark-text">My Past Tournaments</h3>
                <motion.div initial="hidden" animate="visible" variants={listVariants}>
                    {pastTournaments.length > 0 ? (
                        pastTournaments.map((t, index) => <TournamentCard key={t.id} tournament={t} isJoined={true} onSelect={onSelectTournament} onViewParticipants={onViewParticipants} index={index} />)
                    ) : (
                        <p className="text-dark-text-secondary p-4 text-center">No past tournaments.</p>
                    )}
                </motion.div>
            </section>
        </div>
    );
};

export default UserProfile;