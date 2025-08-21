"use client"

import React from 'react';
import { urlFor } from '../lib/sanity';

const ListView = ({ projects, projectsLoading }) => {
  // Filter projects that have hero images or fallback to front page images
  const projectsWithImages = projects.filter(project => 
    (project.heroImage && project.heroImage.asset) || 
    (project.frontPageImages && project.frontPageImages.length > 0)
  ).map(project => {
    let heroImage;
    
    // Prefer the dedicated hero image if available
    if (project.heroImage && project.heroImage.asset) {
      heroImage = project.heroImage;
    } else {
      // Fallback to first front page image
      const validImages = project.frontPageImages.filter(img => !img._upload && img.asset);
      if (validImages.length === 0) return null;
      heroImage = validImages[0];
    }
    
    return {
      ...project,
      heroImage,
      allImages: project.frontPageImages ? project.frontPageImages.filter(img => !img._upload && img.asset) : []
    };
  }).filter(Boolean);

  if (projectsLoading) {
    return <div className="list-view-container"></div>;
  }

  if (projectsWithImages.length === 0) {
    return (
      <div className="list-view-container">
        <div className="list-view-no-projects site-text">No projects found.</div>
      </div>
    );
  }

  return (
    <div className="list-view-container">
      {/* Scrollable Stack of Full-Height Sections */}
      {projectsWithImages.map((project, index) => (
        <div 
          key={project._id}
          className="list-view-section"
          style={{
            width: '100vw',
            height: '100vh',
            position: 'relative',
            overflow: 'hidden'
          }}
        >
          {/* Hero Image - Full viewport */}
          <img
            src={urlFor(project.heroImage).width(2000).quality(95).url()}
            alt={project.title}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: 'center'
            }}
          />
          
          {/* White Strip with Project Details - Minimal padding, no border */}
          <div 
            className="list-view-details site-text"
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: 'white',
              padding: '10px'
            }}
          >
            <div style={{
              fontSize: '1.25rem'
            }}>
              {project.title}, {project.location}, {project.year}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default ListView;