import React from 'react';

/**
 * Renders the connecting lines between two rounds of a bracket.
 * It dynamically calculates line positions based on the number of matchups,
 * ensuring perfect alignment.
 * @param from - The number of matchups in the source (previous) round.
 * @param to - The number of matchups in the target (next) round.
 */
export const BracketColumnConnector: React.FC<{ from: number, to: number }> = ({ from, to }) => {
    // This connector logic assumes each group of 2 matchups feeds into 1.
    if (from !== to * 2) {
        console.warn("BracketColumnConnector expects 'from' to be double 'to'.", { from, to });
        return null;
    }

    // Create a connector for each matchup in the 'to' column.
    const connectors = Array.from({ length: to }).map((_, i) => {
        // Calculate vertical positions as percentages of the column height.
        // `0.5` is added to get the center of a matchup slot.
        const topMatchupCenter = (i * 2 + 0.5) / from;
        const bottomMatchupCenter = (i * 2 + 1.5) / from;
        const targetMatchupCenter = (i + 0.5) / to;

        return (
            // A container for the lines of one pairing. Spans the full height and width of the column.
            <div key={i} className="absolute top-0 left-0 w-full h-full">
                {/* 1. Horizontal line from the top source matchup, extending halfway across the connector column. */}
                <div className="absolute right-1/2 w-1/2 h-px bg-dark-border"
                     style={{ top: `calc(${topMatchupCenter} * 100%)` }} />
                
                {/* 2. Horizontal line from the bottom source matchup. */}
                <div className="absolute right-1/2 w-1/2 h-px bg-dark-border"
                     style={{ top: `calc(${bottomMatchupCenter} * 100%)` }} />

                {/* 3. Vertical line connecting the two horizontal stubs. */}
                <div className="absolute right-1/2 w-px bg-dark-border"
                     style={{
                         top: `calc(${topMatchupCenter} * 100%)`,
                         height: `calc((${bottomMatchupCenter} - ${topMatchupCenter}) * 100%)`
                     }} />

                {/* 4. Horizontal line from the vertical connector to the target matchup in the next round. */}
                <div className="absolute left-1/2 w-1/2 h-px bg-dark-border"
                     style={{ top: `calc(${targetMatchupCenter} * 100%)` }} />
            </div>
        );
    });

    // The main container for the connector column. `self-stretch` is crucial for it to take the full height.
    return <div className="relative self-stretch w-8 sm:w-16" aria-hidden="true">{connectors}</div>;
};

/**
 * Renders connecting lines for a pair of matchups in a double-elimination bracket.
 * Designed to be placed inside a relative container that holds the two matchups.
 * Assumes a fixed height for matchups (77px) and spacing.
 */
export const ConnectingLines: React.FC = () => (
    <div className="absolute top-0 left-full w-4 sm:w-8 h-full" aria-hidden="true">
        {/* Horizontal line from top matchup (center at 38.5px) */}
        <div className="absolute left-0 w-1/2 h-px bg-dark-border" style={{ top: '38.5px' }} />
        {/* Horizontal line from bottom matchup (center at container_height - 38.5px) */}
        <div className="absolute left-0 w-1/2 h-px bg-dark-border" style={{ bottom: '38.5px' }} />
        {/* Vertical connecting line */}
        <div className="absolute left-1/2 w-px bg-dark-border" style={{ top: '38.5px', bottom: '38.5px' }} />
        {/* Horizontal line to next matchup */}
        <div className="absolute left-1/2 w-1/2 h-px bg-dark-border top-1/2" />
    </div>
);

/**
 * Renders a single horizontal connector line for a matchup.
 * Designed to be placed inside a relative container that holds one matchup.
 */
export const SingleConnector: React.FC = () => (
    <div className="absolute top-0 left-full w-4 sm:w-8 h-full" aria-hidden="true">
        <div className="absolute top-1/2 left-0 w-full h-px bg-dark-border" />
    </div>
);