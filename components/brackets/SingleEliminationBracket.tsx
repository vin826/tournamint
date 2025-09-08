'use client';

import React, { useRef, useLayoutEffect } from 'react';
import { motion, PanInfo,useMotionValue } from 'motion/react';
import { Tournament, User } from '../../lib/types';
import { BracketMatchup } from './BracketMatchup';
import { BracketColumnConnector } from './BracketConnectors';

interface BracketProps {
    tournament: Tournament;
    getParticipant: (id: string | null) => User | null;
    onMatchClick?: (matchId: string) => void;
}


const SingleEliminationBracket: React.FC<BracketProps> = ({ tournament, getParticipant, onMatchClick }) => {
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

    if (!tournament.matchups) {
        return <div className="p-8 text-center text-dark-text-secondary">No bracket data available for this tournament.</div>;
    }
    const matchups = tournament.matchups;
    
    // Helper to create matchup props from tournament data
    const createMatchupProps = (matchId: string) => {
        const matchData = matchups[matchId];
        if (!matchData) return null;
        
        const p1 = getParticipant(matchData.p1.id);
        const p2 = getParticipant(matchData.p2.id);

        return {
            key: matchId,
            p1: { id: matchData.p1.id, name: p1?.username || 'TBD', avatarUrl: p1?.avatar_url, score: matchData.p1.score },
            p2: { id: matchData.p2.id, name: p2?.username || 'TBD', avatarUrl: p2?.avatar_url, score: matchData.p2.score },
            winnerId: matchData.winnerId ?? null,
        };
    };

    const r1_m1 = createMatchupProps('R1M1');
    const r1_m2 = createMatchupProps('R1M2');
    const r1_m3 = createMatchupProps('R1M3');
    const r1_m4 = createMatchupProps('R1M4');
    const r2_m1 = createMatchupProps('R2M1');
    const r2_m2 = createMatchupProps('R2M2');
    const r3_m1 = createMatchupProps('R3M1');

    if (!r1_m1 || !r1_m2 || !r1_m3 || !r1_m4 || !r2_m1 || !r2_m2 || !r3_m1) {
       return <div className="p-8 text-center text-dark-text-secondary">Bracket data is incomplete for this view.</div>;
    }
    
    const winner = getParticipant(r3_m1.winnerId);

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
                className="flex justify-start items-stretch min-w-max px-2 sm:px-4 py-32 sm:py-56 relative"
                onPan={handlePan}
                whileTap={{ cursor: 'grabbing' }}
                style={{ x, y, scale, transformOrigin: '0 0' }}
            >
                
                {/* Round 1: Quarterfinals */}
                <div className="flex flex-col justify-around w-48 sm:w-56 relative">
                    <h4 className="text-center font-bold text-base sm:text-lg text-dark-text-secondary absolute -top-8 w-full">Quarterfinals</h4>
                    {/* Top Pair */}
                    <div className="flex flex-col space-y-20">
                      <BracketMatchup {...r1_m1} onClick={onMatchClick ? () => onMatchClick('R1M1') : undefined} />
                      <BracketMatchup {...r1_m2} onClick={onMatchClick ? () => onMatchClick('R1M2') : undefined} />
                    </div>
                    {/* Bottom Pair */}
                     <div className="flex flex-col space-y-20">
                      <BracketMatchup {...r1_m3} onClick={onMatchClick ? () => onMatchClick('R1M3') : undefined} />
                      <BracketMatchup {...r1_m4} onClick={onMatchClick ? () => onMatchClick('R1M4') : undefined} />
                    </div>
                </div>
                
                <BracketColumnConnector from={4} to={2} />

                 {/* Round 2: Semifinals */}
                <div className="flex flex-col justify-around w-48 sm:w-56 relative">
                     <h4 className="text-center font-bold text-base sm:text-lg text-dark-text-secondary absolute -top-8 w-full">Semifinals</h4>
                    <BracketMatchup {...r2_m1} onClick={onMatchClick ? () => onMatchClick('R2M1') : undefined} />
                    <BracketMatchup {...r2_m2} onClick={onMatchClick ? () => onMatchClick('R2M2') : undefined} />
                </div>

                <BracketColumnConnector from={2} to={1} />

                {/* Final */}
                <div className="flex flex-col justify-center w-48 sm:w-56 relative">
                    <h4 className="text-center font-bold text-base sm:text-lg text-dark-text-secondary absolute -top-8 w-full">Finals</h4>
                    <BracketMatchup {...r3_m1} onClick={onMatchClick ? () => onMatchClick('R3M1') : undefined} />
                </div>

                {/* Winner */}
                 <div className="flex flex-col justify-center w-48 sm:w-56 relative pl-12 sm:pl-20">
                    <h4 className="text-center font-bold text-base sm:text-lg text-dark-text-secondary absolute -top-8 w-full">Winner</h4>
                    {winner ? (
                        <motion.div 
                            className="flex flex-col items-center justify-center h-[77px] bg-dark-card rounded-md border-2 border-yellow-400 shadow-lg p-2 space-y-1"
                            initial={{ scale: 0.8, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 300, damping: 20 }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-400" viewBox="0 0 20 20" fill="currentColor">
                              <path d="M16.1,4.1C16,4,15.9,4,15.8,4H14V3c0-0.6-0.4-1-1-1H7C6.4,2,6,2.4,6,3v1H4.2c-0.1,0-0.2,0-0.3,0.1c-0.4,0.2-0.5,0.7-0.3,1.1l1.5,3C5.2,8.6,5.6,8.8,6,8.8h1.2L7,15.2c-0.1,0.5,0.4,1,0.9,1h4.1c0.5,0,1-0.5,0.9-1l-0.2-6.4H14c0.4,0,0.8-0.2,0.9-0.6l1.5-3C16.6,4.8,16.5,4.3,16.1,4.1z M12,4h-4V3.5C8,3.2,8.2,3,8.5,3h3C11.8,3,12,3.2,12,3.5V4z"/>
                              <path d="M6,17.2C6,17.6,6.4,18,6.8,18h6.4c0.4,0,0.8-0.4,0.8-0.8v-0.1h-8V17.2z"/>
                            </svg>
                            <div className="flex items-center space-x-2">
                                {winner.avatar_url && <img src={winner.avatar_url} alt={winner.username} className="w-5 h-5 rounded-full" />}
                                <span className="font-bold text-base truncate" title={winner.username}>
                                    {winner.username}
                                </span>
                            </div>
                        </motion.div>
                    ) : (
                        <div className="flex items-center justify-center h-[77px] bg-dark-card rounded-md opacity-40">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-dark-border" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M16.1,4.1C16,4,15.9,4,15.8,4H14V3c0-0.6-0.4-1-1-1H7C6.4,2,6,2.4,6,3v1H4.2c-0.1,0-0.2,0-0.3,0.1c-0.4,0.2-0.5,0.7-0.3,1.1l1.5,3C5.2,8.6,5.6,8.8,6,8.8h1.2L7,15.2c-0.1,0.5,0.4,1,0.9,1h4.1c0.5,0,1-0.5,0.9-1l-0.2-6.4H14c0.4,0,0.8-0.2,0.9-0.6l1.5-3C16.6,4.8,16.5,4.3,16.1,4.1z M12,4h-4V3.5C8,3.2,8.2,3,8.5,3h3C11.8,3,12,3.2,12,3.5V4z"/>
                                <path d="M6,17.2C6,17.6,6.4,18,6.8,18h6.4c0.4,0,0.8-0.4,0.8-0.8v-0.1h-8V17.2z"/>
                            </svg>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
    );
};

export default SingleEliminationBracket;

