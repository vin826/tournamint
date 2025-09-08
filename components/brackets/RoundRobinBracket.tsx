'use client';

import React, { useRef, useLayoutEffect } from 'react';
import { motion, PanInfo, useMotionValue } from 'motion/react';
import { Tournament, User } from '../../lib/types';

interface BracketProps {
    tournament: Tournament;
    getParticipant: (id: string | null) => User | null;
}

const RoundRobinBracket: React.FC<BracketProps> = ({ tournament, getParticipant }) => {
    const constraintsRef = useRef<HTMLDivElement>(null);
    const dragTargetRef = useRef<HTMLDivElement>(null);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const scale = useMotionValue(1);
    
    // For pinch gesture
    const pinchStartDistance = useRef(0);
    const pinchStartScale = useRef(1);
    const pinchStartCenter = useRef({ x: 0, y: 0 });

    const dragConstraints = useRef({ top: 0, left: 0, right: 0, bottom: 0 });

    useLayoutEffect(() => {
        const calculateConstraints = () => {
            if (constraintsRef.current && dragTargetRef.current) {
                const container = constraintsRef.current;
                const content = dragTargetRef.current;
                const currentScale = scale.get();

                const containerWidth = container.offsetWidth;
                const contentWidth = content.offsetWidth;
                const containerHeight = container.offsetHeight;
                const contentHeight = content.offsetHeight;

                dragConstraints.current = {
                    left: Math.min(0, containerWidth - contentWidth * currentScale),
                    right: 0,
                    top: Math.min(0, containerHeight - contentHeight * currentScale),
                    bottom: 0,
                };
                
                // Clamp current position after constraints change
                x.set(Math.max(dragConstraints.current.left, Math.min(dragConstraints.current.right, x.get())));
                y.set(Math.max(dragConstraints.current.top, Math.min(dragConstraints.current.bottom, y.get())));
            }
        };

        calculateConstraints();
        const unsubscribeScale = scale.on("change", calculateConstraints);
        window.addEventListener('resize', calculateConstraints);
        
        return () => {
            unsubscribeScale();
            window.removeEventListener('resize', calculateConstraints);
        };
    }, [scale, x, y]);

    const handlePan = (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
        const { left, right, top, bottom } = dragConstraints.current;
        const newX = x.get() + info.delta.x;
        const newY = y.get() + info.delta.y;
        x.set(Math.max(left, Math.min(right, newX)));
        y.set(Math.max(top, Math.min(bottom, newY)));
    };

    const handleZoom = (newScale: number, originX: number, originY: number) => {
        const currentScale = scale.get();
        const clampedScale = Math.min(Math.max(newScale, 0.5), 2);

        if (clampedScale === currentScale) return;

        const pointX = (originX - x.get()) / currentScale;
        const pointY = (originY - y.get()) / currentScale;

        const newX = originX - pointX * clampedScale;
        const newY = originY - pointY * clampedScale;

        scale.set(clampedScale);
        x.set(newX);
        y.set(newY);
    };

    const handleWheel = (event: React.WheelEvent) => {
        event.preventDefault();
        const rect = event.currentTarget.getBoundingClientRect();
        const newScale = scale.get() * (1 - event.deltaY * 0.002);
        handleZoom(newScale, event.clientX - rect.left, event.clientY - rect.top);
    };

    const getDistance = (touches: React.TouchList) => Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);
    const getCenter = (touches: React.TouchList) => ({
        x: (touches[0].clientX + touches[1].clientX) / 2,
        y: (touches[0].clientY + touches[1].clientY) / 2,
    });

    const handleTouchStart = (event: React.TouchEvent) => {
        if (event.touches.length === 2) {
            event.preventDefault();
            pinchStartDistance.current = getDistance(event.touches);
            pinchStartScale.current = scale.get();
            const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
            const center = getCenter(event.touches);
            pinchStartCenter.current = { x: center.x - rect.left, y: center.y - rect.top };
        }
    };

    const handleTouchMove = (event: React.TouchEvent) => {
        if (event.touches.length === 2) {
            event.preventDefault();
            const newDist = getDistance(event.touches);
            const newScale = pinchStartScale.current * (newDist / pinchStartDistance.current);
            handleZoom(newScale, pinchStartCenter.current.x, pinchStartCenter.current.y);
        }
    };
    
    // Show a max of 6 participants for this example view
    const participants = tournament.participants.slice(0, 6)
      .map(id => getParticipant(id))
      .filter((u): u is User => u !== null);

    if (participants.length === 0) {
        return <p className="text-center text-dark-text-secondary p-8">No participants to display.</p>
    }

    return (
        <div 
            ref={constraintsRef} 
            className="p-2 sm:p-4 overflow-hidden bg-dark-bg cursor-grab" 
            onWheel={handleWheel}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
        >
            <motion.div
                ref={dragTargetRef}
                onPan={handlePan}
                whileTap={{ cursor: 'grabbing' }}
                style={{ x, y, scale, transformOrigin: '0 0' }}
                className="min-w-max"
            >
                <h3 className="text-xl sm:text-2xl font-bold mb-4 text-center">Round Robin Group</h3>
                <p className="text-center text-dark-text-secondary mb-4 text-xs sm:text-base">Showing first {participants.length} players.</p>
                <div className="bg-dark-card rounded-lg p-1 sm:p-2">
                    <table className="w-full text-xs sm:text-sm text-left border-separate border-spacing-0">
                        <thead className="text-xs text-dark-text-secondary uppercase sticky top-0 bg-dark-card">
                            <tr>
                                <th className="p-8 text-left">Player</th>
                                {participants.map(p => (
                                    <th key={p.id} className="p-8 text-center w-20" title={p.username}>
                                        <img src={p.avatar_url} alt={p.username} className="w-8 h-8 rounded-full mx-auto" />
                                    </th>
                                ))}
                                <th className="p-8 text-center">Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {participants.map((p1, index) => (
                                <tr key={p1.id} className="hover:bg-dark-bg/50 transition-colors duration-150">
                                    <td className="p-8 font-bold border-t border-dark-border">
                                        <div className="flex items-center space-x-2">
                                            <img src={p1.avatar_url} alt={p1.username} className="w-8 h-8 rounded-full" />
                                            <span>{p1.username}</span>
                                        </div>
                                    </td>
                                    {participants.map(p2 => {
                                        if (p1.id === p2.id) {
                                            return <td key={p2.id} className="p-8 text-center bg-dark-border border-t border-dark-border">--</td>
                                        }
                                        // Mock scores
                                        const score1 = Math.floor(Math.random() * 3);
                                        const score2 = score1 === 2 ? Math.floor(Math.random() * 2) : 2;
                                        const isWinner = score1 > score2;
                                        return (
                                            <td key={p2.id} className={`p-8 text-center border-t border-dark-border ${isWinner ? 'text-green-400 font-bold' : ''}`}>
                                                {score1}-{score2}
                                            </td>
                                        );
                                    })}
                                    <td className="p-8 text-center font-bold border-t border-dark-border">
                                        {/* Mock total score */}
                                        {`${Math.floor(Math.random() * 5)}-${Math.floor(Math.random() * 5)}`}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default RoundRobinBracket;