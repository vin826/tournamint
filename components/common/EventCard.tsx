'use client';

import React from 'react';
import { motion } from 'motion/react';
import { Event } from '../../lib/types';

interface EventCardProps {
  event: Event;
  onSelect: () => void;
  index: number;
}

const cardVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: i * 0.1,
    },
  }),
};

const EventCard: React.FC<EventCardProps> = ({ event, onSelect, index }) => {
  return (
    <motion.div 
      className="bg-dark-card border-b border-dark-border cursor-pointer transition-colors hover:bg-dark-card/80"
      onClick={onSelect}
      custom={index}
      initial="hidden"
      animate="visible"
      variants={cardVariants}
      viewport={{ once: true }}
    >
      <img src={event.banner_image_url} alt={event.name} className="w-full h-40 object-cover" />
      <div className="p-4">
        <h3 className="text-xl font-bold text-dark-text">{event.name}</h3>
        <p className="text-dark-text-secondary mt-1">{event.description}</p>
      </div>
    </motion.div>
  );
};

export default EventCard;