"use client"

import React from 'react';

const Header = ({ currentView = 'grid', onViewChange, archiveOpen = false, studioOpen = false, headerVisible = false }) => {
  const isStudioView = currentView === 'studio';
  
  return (
    <div className={`dgn-header ${headerVisible ? 'show' : ''}`}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(9, 1fr)',
        width: '100%',
        boxSizing: 'border-box',
        alignItems: 'center',
        height: '100%'
      }}>
        {/* Column 1 - DGN */}
        <div style={{ gridColumn: '1' }}>
          DGN
        </div>
        
        {/* Column 2 - Projects, Studio */}
        <div style={{ gridColumn: '2' }}>
          <span
            onClick={() => onViewChange && onViewChange('grid')}
            className={`header-nav-item ${(currentView === 'grid' && !archiveOpen && !isStudioView) || (archiveOpen && !isStudioView) ? 'active' : ''}`}
          >
            Projects
          </span>
          {', '}
          <span
            onClick={() => onViewChange && onViewChange('studio')}
            className={`header-nav-item ${isStudioView ? 'active' : ''}`}
          >
            Studio
          </span>
        </div>
        
        {/* Column 9 - INDEX/GRID */}
        <div style={{ gridColumn: '9', textAlign: 'right' }}>
          {!isStudioView ? (
            <span
              onClick={() => onViewChange && onViewChange(archiveOpen ? 'grid' : 'index')}
              className="header-nav-item"
              style={{ cursor: onViewChange ? 'pointer' : 'default'}}
            >
              {archiveOpen ? '( Grid )' : '( Index )'}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
};

export default Header;