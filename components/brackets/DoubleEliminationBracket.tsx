'use client';

import React, { useRef, useLayoutEffect } from 'react';
import { motion, PanInfo,useMotionValue } from 'motion/react';
import { Tournament, User } from '../../lib/types';
import { BracketMatchup } from './BracketMatchup';
import { ConnectingLines, SingleConnector } from './BracketConnectors';

interface BracketProps {
    tournament: Tournament;
    getParticipant: (id: string | null) => User | null;
}

const DoubleEliminationBracket: React.FC<BracketProps> = ({ tournament, getParticipant }) => {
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

    // ---- Data Simulation from actual participants ----
    // Allow null placeholders for byes/TBD slots
    const players: (string | null)[] = [...tournament.participants];
    while (players.length < 8) {
        players.push(null); // Pad with null for byes/TBD
    }
    const initialPlayers = players.slice(0, 8);

    const simulateMatch = (p1Id: string | null, p2Id: string | null) => {
        const p1 = getParticipant(p1Id);
        const p2 = getParticipant(p2Id);
        
        if (!p1Id) return { 
            p1: { id: p1Id, name: 'TBD', avatarUrl: undefined, score: 0 }, 
            p2: { id: p2Id, name: p2?.username || 'TBD', avatarUrl: p2?.avatar_url, score: 2 }, 
            winner: p2Id, loser: p1Id, winnerId: 'p2' as const 
        };
        if (!p2Id) return { 
            p1: { id: p1Id, name: p1?.username || 'TBD', avatarUrl: p1?.avatar_url, score: 2 }, 
            p2: { id: p2Id, name: 'TBD', avatarUrl: undefined, score: 0 }, 
            winner: p1Id, loser: p2Id, winnerId: 'p1' as const 
        };
        
        const isP1Winner = (p1Id.charCodeAt(5) % 2) !== (p2Id.charCodeAt(5) % 2); // Pseudo-random but stable
        
        return {
            p1: { id: p1Id, name: p1?.username || 'TBD', avatarUrl: p1?.avatar_url, score: isP1Winner ? 2 : Math.floor(Math.random() * 2) },
            p2: { id: p2Id, name: p2?.username || 'TBD', avatarUrl: p2?.avatar_url, score: !isP1Winner ? 2 : Math.floor(Math.random() * 2) },
            winner: isP1Winner ? p1Id : p2Id,
            loser: isP1Winner ? p2Id : p1Id,
            winnerId: (isP1Winner ? 'p1' : 'p2') as 'p1' | 'p2',
        };
    };

    // Spacing configuration
    const matchHeight = 77;
    const matchSpacing = 80; // Corresponds to space-y-20
    const pairSpacing = 160; // Corresponds to space-y-40

    // Upper Bracket Simulation
    const ub_r1_m1 = simulateMatch(initialPlayers[0], initialPlayers[1]);
    const ub_r1_m2 = simulateMatch(initialPlayers[2], initialPlayers[3]);
    const ub_r1_m3 = simulateMatch(initialPlayers[4], initialPlayers[5]);
    const ub_r1_m4 = simulateMatch(initialPlayers[6], initialPlayers[7]);

    const ub_r2_m1 = simulateMatch(ub_r1_m1.winner, ub_r1_m2.winner);
    const ub_r2_m2 = simulateMatch(ub_r1_m3.winner, ub_r1_m4.winner);

    const ub_final = simulateMatch(ub_r2_m1.winner, ub_r2_m2.winner);

    // Lower Bracket Simulation
    const lb_r1_m1 = simulateMatch(ub_r1_m1.loser, ub_r1_m2.loser);
    const lb_r1_m2 = simulateMatch(ub_r1_m3.loser, ub_r1_m4.loser);

    const lb_r2_m1 = simulateMatch(ub_r2_m2.loser, lb_r1_m1.winner);
    const lb_r2_m2 = simulateMatch(ub_r2_m1.loser, lb_r1_m2.winner);

    const lb_r3_m1 = simulateMatch(lb_r2_m1.winner, lb_r2_m2.winner);
    const lb_final = simulateMatch(ub_final.loser, lb_r3_m1.winner);
    
    // Grand Final Simulation
    const grand_final = simulateMatch(ub_final.winner, lb_final.winner);

    const ub_r1_pair_height = (matchHeight * 2) + matchSpacing;
    const ub_r1_full_height = (ub_r1_pair_height * 2) + pairSpacing;
    const ub_r2_top_padding = (ub_r1_full_height - ub_r1_pair_height) / 2;
    const ub_final_top_padding = (ub_r1_full_height - matchHeight) / 2;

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
                className="flex flex-col min-w-max p-2 sm:p-4 space-y-12 sm:space-y-16"
                onPan={handlePan}
                whileTap={{ cursor: 'grabbing' }}
                style={{ x, y, scale, transformOrigin: '0 0' }}
            >
                {/* Upper Bracket */}
                <div>
                    <h4 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-blue-400">Upper Bracket</h4>
                    <div className="flex justify-start items-start space-x-2 sm:space-x-4">
                        {/* UB Round 1 */}
                        <div className="flex flex-col space-y-40">
                            <div className="relative"><div className="flex flex-col space-y-20"><BracketMatchup {...ub_r1_m1} /><BracketMatchup {...ub_r1_m2} /></div><ConnectingLines /></div>
                            <div className="relative"><div className="flex flex-col space-y-20"><BracketMatchup {...ub_r1_m3} /><BracketMatchup {...ub_r1_m4} /></div><ConnectingLines /></div>
                        </div>
                        {/* UB Round 2 */}
                        <div style={{ paddingTop: `${ub_r2_top_padding}px` }}>
                             <div className="relative"><div className="flex flex-col space-y-20"><BracketMatchup {...ub_r2_m1} /><BracketMatchup {...ub_r2_m2} /></div><ConnectingLines /></div>
                        </div>
                        {/* UB Final */}
                        <div style={{ paddingTop: `${ub_final_top_padding}px` }}>
                            <div className="relative"><BracketMatchup {...ub_final} /><SingleConnector /></div>
                        </div>
                         {/* Grand Final */}
                        <div style={{ paddingTop: `${ub_final_top_padding}px` }}>
                            <h4 className="text-lg font-bold mb-2 text-center text-yellow-400">Grand Final</h4>
                            <BracketMatchup {...grand_final} />
                        </div>
                    </div>
                </div>

                {/* Lower Bracket */}
                <div>
                    <h4 className="text-xl sm:text-2xl font-bold mb-4 sm:mb-6 text-red-400">Lower Bracket</h4>
                    <div className="flex justify-start items-start space-x-2 sm:space-x-4">
                        {/* LB Round 1 & 2 */}
                        <div className="flex flex-col justify-around h-full space-y-32" style={{ paddingTop: `${(matchHeight + matchSpacing) / 2}px`}}>
                            <div className="relative"><div className="flex flex-col space-y-20"><BracketMatchup {...lb_r1_m1} /><BracketMatchup {...lb_r1_m2} /></div><ConnectingLines /></div>
                        </div>
                        <div className="flex flex-col justify-around h-full space-y-20" style={{ paddingTop: '38.5px' }}>
                             <div className="relative"><BracketMatchup {...lb_r2_m1} /><ConnectingLines /></div>
                             <div className="relative" style={{marginTop: '170px'}}><BracketMatchup {...lb_r2_m2} /><ConnectingLines /></div>
                        </div>
                         {/* LB Round 3 */}
                         <div style={{ paddingTop: '165px' }}>
                             <div className="relative"><BracketMatchup {...lb_r3_m1} /><SingleConnector /></div>
                         </div>
                         {/* LB Final */}
                          <div style={{ paddingTop: '165px' }}>
                             <div className="relative"><BracketMatchup {...lb_final} /><SingleConnector /></div>
                         </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default DoubleEliminationBracket;